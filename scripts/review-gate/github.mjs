const API_ORIGIN = 'https://api.github.com'
const GITHUB_ACTIONS_APP_ID = 15368
const CHECK_NAME = 'Review gate details'
const STATUS_NAME = 'Review gate'
const PASSING_CONCLUSIONS = ['success', 'neutral']

export class InvalidRepositoryFile extends Error {}

function ignoreNotFound(request) {
    return request.catch((error) => {
        if (error.status !== 404) throw error
    })
}

function pathParts(path) {
    return path.split('/').map(encodeURIComponent).join('/')
}

function createRequest(token, fetchApi) {
    return async function request(method, path, body) {
        let response
        try {
            response = await fetchApi(`${API_ORIGIN}${path}`, {
                method,
                redirect: 'error',
                signal: AbortSignal.timeout(10_000),
                headers: {
                    Accept: 'application/vnd.github+json',
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'User-Agent': 'PostHog-review-gate',
                    'X-GitHub-Api-Version': '2026-03-10',
                },
                ...(body === undefined ? {} : { body: JSON.stringify(body) }),
            })
        } catch {
            throw new Error(`GitHub ${method} request failed to connect or timed out`)
        }
        if (!response.ok) {
            const error = new Error(`GitHub ${method} ${path.split('?')[0]} failed with HTTP ${response.status}`)
            error.status = response.status
            throw error
        }
        return {
            data: response.status === 204 ? null : await response.json(),
            next: response.headers.get('link')?.includes('rel="next"'),
        }
    }
}

export function createRepository(token, fullName, fetchApi = fetch) {
    const auth = createRequest(token, fetchApi)
    const path = `/repos/${pathParts(fullName)}`
    const request = (method, suffix, body) => auth(method, path + suffix, body)
    const get = async (suffix) => (await request('GET', suffix)).data
    const list = (suffix, key) => paginated(request, suffix, key)
    const getContents = (filename, ref) => {
        const suffix = ref === undefined ? '' : `?ref=${encodeURIComponent(ref)}`
        return ignoreNotFound(get(`/contents/${pathParts(filename)}${suffix}`))
    }
    async function writeCheckRun(sha, existing, output) {
        const payload = {
            ...output,
            status: 'completed',
            conclusion: output.conclusion ?? 'neutral',
            completed_at: new Date().toISOString(),
        }
        const { data } = existing
            ? await request('PATCH', `/check-runs/${existing.id}`, payload)
            : await request('POST', '/check-runs', { name: CHECK_NAME, head_sha: sha, ...payload })
        return data
    }

    return {
        async branchCommit(branch) {
            if (typeof branch !== 'string' || !branch) throw new Error('GitHub did not return the default branch')
            const ref = await get(`/git/ref/heads/${pathParts(branch)}`)
            const sha = ref?.object?.sha
            if (typeof sha !== 'string' || !/^[a-f\d]{40,64}$/i.test(sha)) {
                throw new Error('GitHub did not return the default branch commit')
            }
            return sha
        },
        async readFile(filename, ref) {
            const file = await getContents(filename, ref)
            if (file === undefined) return
            if (
                file?.type !== 'file' ||
                file.encoding !== 'base64' ||
                typeof file.content !== 'string' ||
                file.target ||
                file.submodule_git_url
            ) {
                throw new InvalidRepositoryFile(`GitHub did not return ${filename} as a file with base64 content`)
            }
            return Buffer.from(file.content, 'base64').toString('utf8')
        },
        getPull: (number) => get(`/pulls/${number}`),
        listOpenPulls: () => list('/pulls?state=open'),
        async listFiles({ number, changed_files }) {
            const files = await list(`/pulls/${number}/files`)
            if (
                files.length !== changed_files ||
                files.some(
                    ({ filename, status, sha }) =>
                        typeof filename !== 'string' || typeof status !== 'string' || typeof sha !== 'string'
                )
            ) {
                throw new Error('GitHub did not return the complete list of changed files')
            }
            return files
        },
        listReviews: (number) => list(`/pulls/${number}/reviews`),
        async canWrite(user) {
            const result = await get(`/collaborators/${encodeURIComponent(user)}/permission`)
            if (typeof result?.permission !== 'string')
                throw new Error('GitHub did not return collaborator permissions')
            return ['write', 'maintain', 'admin'].includes(result.permission)
        },
        async findCheck(sha) {
            const filter = new URLSearchParams({
                check_name: CHECK_NAME,
                app_id: String(GITHUB_ACTIONS_APP_ID),
            })
            const checks = await list(`/commits/${encodeURIComponent(sha)}/check-runs?${filter}`, 'check_runs')
            return checks.find((check) => check.app?.id === GITHUB_ACTIONS_APP_ID && check.name === CHECK_NAME)
        },
        async writeCheck(sha, existing, output) {
            let check
            try {
                check = await writeCheckRun(sha, existing, output)
            } finally {
                await request('POST', `/statuses/${sha}`, {
                    state: PASSING_CONCLUSIONS.includes(output.conclusion) ? 'success' : 'pending',
                    context: STATUS_NAME,
                    description: output.output.title.slice(0, 140),
                    target_url: check?.html_url,
                })
            }
        },
        requestPeople: (number, reviewers) => request('POST', `/pulls/${number}/requested_reviewers`, { reviewers }),
    }
}

async function paginated(request, path, key) {
    const result = []
    const separator = path.includes('?') ? '&' : '?'
    for (let page = 1; ; page++) {
        const { data, next } = await request('GET', `${path}${separator}per_page=100&page=${page}`)
        const items = key ? data?.[key] : data
        if (!Array.isArray(items)) throw new Error('GitHub returned an invalid list')
        result.push(...items)
        if (!next) return result
    }
}
