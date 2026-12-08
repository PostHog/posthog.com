import { GatsbyNode } from 'gatsby'

export const createSchemaCustomization: GatsbyNode['createSchemaCustomization'] = async ({ actions, schema }) => {
    const { createTypes } = actions
    createTypes(`
    type Mdx implements Node {
      frontmatter: Frontmatter
      avatar: String
      teamMember: Mdx
      name: String
      childMdx: Mdx
      ts: Date
    }
    type MdxFields {
      slug: String
      wordCount: Int
      contributors: [Contributors]
      appConfig: [AppConfig]
      commits: [Commit]
      templateConfigs: [TemplateConfig]
    }
    type Commit {
      author: GitHubUser
      date: Date
      message: String
      url: String
    }
    type TemplateConfigField {
      key: String
      type: String
      label: String
      required: Boolean
      description: String
      default: JSON
    }
    type TemplateConfig {
      templateId: String
      name: String
      type: String
      inputs_schema: [TemplateConfigField]
    }
    type GitHubUser {
      avatar_url: String
      html_url: String
      login: String
    }
    type AshbyJobPostingTableOfContents {
      value: String,
      url: String,
      depth: Int,
    }
    type AshbyJobPostingFields {
      tableOfContents: [AshbyJobPostingTableOfContents]
    }
    type AppConfig {
      key: String
      name: String
      required: Boolean
      type: String
      hint: String
      description: String
    }
    type Contributors {
      avatar: String
      url: String
      username: String
      teamData: TeamData
      profile: SqueakProfile @link(by: "github", from: "url")
    }
    type FrontmatterSEO {
      metaTitle: String
      metaDescription: String
    }
    type AuthorsJson implements Node {
      profile: SqueakProfile @link(by: "squeakId", from: "profile_id")
    }
    type FrontmatterReport {
      title: String
      source: String
      receivedAgo: String
      body: String
      suggestedAction: String
      actionNote: String
      affected: String
    }
    # One real report from PostHog's own inbox, published on /docs/self-driving/from-our-inbox.
    type FrontmatterInboxExamplePullRequest {
      url: String
      title: String
      mergedAt: Date @dateformat
    }
    # Work that needed no pull request, e.g. a scout that fixed its own instructions.
    type FrontmatterInboxExampleResolution {
      label: String
      resolvedAt: Date @dateformat
    }
    type FrontmatterInboxExample {
      reportId: String
      publishedAt: Date @dateformat
      outcome: String
      pullRequest: FrontmatterInboxExamplePullRequest
      resolution: FrontmatterInboxExampleResolution
    }
    type FrontmatterWatches {
      name: String
      detail: String
    }
    type FrontmatterRequires {
      label: String
      level: String
    }
    # A pocket-guide chapter's one action. Scout chapters carry a scout instead – this is how a
    # volume whose answer isn't a scout still ends on something to do.
    type FrontmatterPocketGuideCtaRequires {
      label: String
    }
    type FrontmatterPocketGuideCta {
      kind: String
      label: String
      prompt: String
      href: String
      note: String
      requires: FrontmatterPocketGuideCtaRequires
    }
    type FrontmatterHogpediaInfoboxRow {
      label: String
      value: String
    }
    type FrontmatterHogpediaInfobox {
      title: String
      # A component name exported by @posthog/brand/hoggies, e.g. "HedgehogChartHog".
      hog: String
      caption: String
      rows: [FrontmatterHogpediaInfoboxRow]
    }
    type FrontmatterHogpediaReference {
      id: String
      text: String
      url: String
    }
    type FrontmatterHogpediaLink {
      title: String
      url: String
    }
    type FrontmatterHogpediaTalkPost {
      author: String
      date: String
      indent: Int
      body: String
    }
    # Namespaced under one key for the same reason as pocketGuideCta: this Frontmatter type
    # covers every MDX file on the site, so a bare "infobox" or "references" key would be one
    # blog post away from a shape conflict. Declared rather than inferred so the template
    # query still compiles when a key happens to be absent from every article.
    type FrontmatterHogpedia {
      tagline: String
      aliases: [String]
      categories: [String]
      notices: [String]
      # "Label|/hogpedia/slug" pairs. Kept as strings so an article's frontmatter stays short.
      seeAlso: [String]
      infobox: FrontmatterHogpediaInfobox
      references: [FrontmatterHogpediaReference]
      external: [FrontmatterHogpediaLink]
      talk: [FrontmatterHogpediaTalkPost]
      # The article a talk page discusses, e.g. "/hogpedia/max-the-hedgehog".
      talkFor: String
      featured: Boolean
      didYouKnow: String
    }
    type Frontmatter {
      authorData: [AuthorsJson] @link(by: "handle", from: "author")
      badge: String
      report: FrontmatterReport
      # Prefixed for the same reason as pocketGuideCta: this Frontmatter type is shared site-wide.
      inboxExample: FrontmatterInboxExample
      premise: String
      tldr: String
      # Short name for tight surfaces like the pocket guide's index tabs. Falls back to title.
      shortTitle: String
      # Position in a pocket guide's reading order. 0 is the front matter; the rest are numbered
      # pages in sequence. Declared so a book page can exist without a report block.
      pocketGuideOrder: Int
      # An orientation page (self-driving's 101, a volume's "foundations" page) – in the book's
      # reading order, but not one of the "N guides" the cover prints.
      isPrimer: Boolean
      # Groups a book's contents into named sections (e.g. "Ask a quick question" vs
      # "Data modeling"). Pages without one print in a single flat list, as before.
      section: String
      watches: [FrontmatterWatches]
      requires: [FrontmatterRequires]
      # Prefixed like pocketGuideOrder: this shared Frontmatter type covers every MDX file on the site,
      # so a plain "cta" key would be one blog post away from a shape conflict.
      pocketGuideCta: FrontmatterPocketGuideCta
      # The product surface a scout template belongs to, e.g. "Error tracking". Drives the
      # inbox's category rail; the list of categories is derived from the templates that
      # declare one, never hardcoded, so adding a template is a content-only change.
      category: String
      schedule: String
      # A scout template PostHog already ships, e.g. "costly-users". Points the guide's CTA at
      # that template in the app instead of encoding this guide's SKILL.md into the link.
      appTemplate: String
      seo: FrontmatterSEO
      # Opt-in for the Plain template (src/templates/Plain.js): a right-hand table of contents.
      # Declared so the template's query works in builds where no page sets it.
      showToc: Boolean
      hogpedia: FrontmatterHogpedia
      # A scout template's SKILL.md sibling carries the canonical monorepo frontmatter, so these
      # are declared here rather than left to inference – see components/SelfDrivingInbox.
      name: String
      allowed_tools: [String]
      featureFlag: String
      hideFromIndex: Boolean
      price: String
      platformLogo: String
      platformIconName: String
      platformSourceType: String
      featuredImageCaption: String
      # "generated" draws the post title onto the featured image for the social card.
      # Absent: the featured image is the social card.
      ogImage: String
      sourceId: String
    }
    type TeamData {
      name: String
      jobTitle: String
    }
    type SidebarsJson implements Node {
      docs: [SidebarNav]
      handbook: [SidebarNav]
    }
    type SidebarNav {
      children: [SidebarNav]
      name: String
      url: String
    }
    type Plugin implements Node {
      name: String,
      url: String,
      description: String,
      verified: Boolean,
      maintainer: String,
      displayOnWebsiteLib: Boolean,
      type: String
      markdown: File @link(from: "markdown___NODE")
      logo: File @link(from: "logo___NODE")
      slug: String
    }
    type NavsJsonMainSubItemsSectionsItems implements Node {
      icon: String,
      title: String,
      url: String,
      badge: String
    }
    type ApiEndpoint implements Node {
      id: String,
      name: String,
      url: String,
      items: String,
    }
    type ApiComponents implements Node {
      id: String,
      components: String,
    }
    type Integration implements Node {
      url: String,
      name: String,
      description: String,
      verified: Boolean,
      maintainer: String,
      imageUrl: String,
    }
    type EarlyAccessFeatureAssignee {
      type: String,
      name: String,
    }
    type EarlyAccessFeature implements Node {
      name: String,
      description: String,
      stage: String,
      documentationUrl: String,
      flagKey: String,
      featureId: String,
      waitlistCount: Int,
      payload: JSON,
      assignee: EarlyAccessFeatureAssignee,
    }
    type Plugin implements Node {
      name: String,
      url: String,
      description: String,
      verified: Boolean,
      maintainer: String,
      displayOnWebsiteLib: Boolean
      type: String,
      markdown: File,
      logo: File,
      slug: String,
      imageLink: String,
    }
    type AshbyJobTableOfContents {
      value: String,
      url: String,
      depth: Int
    }
    type AshbyJobPostingFields {
      title: String,
      slug: String,
      tableOfContents: [AshbyJobTableOfContents],
      html: String,
      title: String,
      slug: String,
      locations: [String],
    }
    type AshbyJobPostingFormDefFieldsSectionsFieldsField {
      type: String,
      title: String,
      isNullable: Boolean,
      path: String
      selectableValues: [AshbyJobPostingSelectableValue!]
    }
    type AshbyJobPostingSelectableValue {
      label: String!
      value: String!
    }
    type AshbyJobPostingFormDefFieldsSectionsFields {
      descriptionPlain: String,
      isRequired: Boolean,
      field: AshbyJobPostingFormDefFieldsSectionsFieldsField
    }
    type AshbyJobPostingFormDefFieldsSections {
      fields: [AshbyJobPostingFormDefFieldsSectionsFields]
    }
    type AshbyJobPostingFormDef {
      sections: [AshbyJobPostingFormDefFieldsSections]
    }
    type AshbyJobPostingInfo {
      descriptionHtml: String,
      applicationFormDefinition: AshbyJobPostingFormDef
    }
    type AshbyJobPosting implements Node {
      fields: AshbyJobPostingFields
      externalLink: String,
      departmentName: String,
      isListed: Boolean,
      publishedDate: Date,
      title: String,
      locationName: String,
      info: AshbyJobPostingInfo,
      parent: AshbyJob,
    }
    type AshbyJobCustomFields {
      value: String,
      title: String,
    }
    type AshbyJob implements Node {
      customFields: [AshbyJobCustomFields],
    }
    type GitHubUser  {
      username: String,
      avatar: String,
      url: String
    }
    type PostHogIssue implements Node {
      user: GitHubUser
      url: String
      title: String
      number: Int
      comments: Int
    }
    type PostHogPull implements Node {
      user: GitHubUser
      url: String
      title: String
      number: Int
    }
    type ResearchMergedPr implements Node {
      title: String
      url: String
      repo: String
      author: String
      mergedAt: String
    }
    type SelfDrivingPullRequest implements Node {
      prNumber: Int
      title: String
      summary: String
      type: String
      scope: String
      url: String
      state: String
      openedAt: Date @dateformat
      mergedAt: Date @dateformat
    }
    type PostTagAttributes {
        label: String
        folder: String
    }
    type PostTagData {
      attributes: PostTagAttributes
    }
    type PostTags {
        data: [PostTagData]
    }
    type PostCategoryAttributes {
        label: String
        folder: String
        post_tags: PostTags
    }
    type PostCategory implements Node {
      attributes: PostCategoryAttributes
    }
    type CommunityStats implements Node {
      forumTag: String
      questions: Int
      resolved: Int
      replies: Int
      helpful: Int
    }
    type ForumContributorTopic {
      label: String
      slug: String
      icon: String
    }
    type ForumContributor implements Node {
      profileId: Int
      firstName: String
      lastName: String
      color: String
      gravatarURL: String
      avatarUrl: String
      topTopic: ForumContributorTopic
    }
    type ProductSectionsSectionsFeatures {
      title: String
      description: String
      icon: String
    }
    type ProductSectionsSections {
      featuresType: String
      features: [ProductSectionsSectionsFeatures]
    }
    type MdxFrontmatterProductSections implements Node {
      sections: [ProductSectionsSections]
    }
    type Roadmap implements Node {
      year: Int
      githubUrls: [String]
      githubPRMetadata: GitHubPRMetadata
      tags: [String]
    }
    type GitHubPRMetadata {
      url: String
      html_url: String
      review_comments_url: String
      comments_url: String
      commits_url: String
      number: Int
      comments: Int
      review_comments: Int
      commits: Int
      additions: Int
      deletions: Int
      changed_files: Int
      user: GitHubUser
      commenters: [GitHubUser]
      reviewers: [GitHubUser]
      reviews_url: String
    }
    type GitHubUser {
      login: String
      avatar_url: String
      html_url: String
      type: String
    }
    type ProductDataProductsPlansTiers {
      current_amount_usd: String
      current_usage: Float
      flat_amount_usd: String
      unit_amount_usd: String
      up_to: Float
    }
    type ProductDataProductsPlans {
      contact_support: Boolean
      unit_amount_usd: Float
      tiers: [ProductDataProductsPlansTiers]
    }
    type ProductDataProductsAddonsPlans {
      contact_support: Boolean
      unit_amount_usd: String
      tiers: [ProductDataProductsPlansTiers]
    }
    type SlackEmoji implements Node {
      name: String
      url: String
      localFile: File @link(from: "fields.localFile")
    }
    type G2Review implements Node {
      attributes: G2ReviewAttributes
    }
    type G2ReviewAttributes {
      title: String
      star_rating: Float
      submitted_at: Date
      comment_answers: G2ReviewCommentAnswers
    }
    type G2ReviewCommentAnswers {
      love: G2ReviewCommentAnswer
      hate: G2ReviewCommentAnswer
      benefits: G2ReviewCommentAnswer
    }
    type G2ReviewCommentAnswer {
      value: String
    }
    type CloudinaryImage implements Node {
      folder: String
      secure_url: String
      public_id: String
    }
    type PostHogPipeline implements Node {
      mdx: Mdx @link(by: "frontmatter.templateId", from: "pipelineId")
      introSnippet: String
      installationSnippet: String
      inputs_schema: [PostHogPipelineInputSchema]
      name: String
      slug: String
      type: String
      category: [String]
      description: String
      icon_url: String
      status: String
    }
    type PostHogPipelineInputSchema {
      key: String
      type: String
      label: String
      secret: Boolean
      required: Boolean
      description: String
    }
    type SdkMarkdownReference implements Node @dontInfer {
      slug: String!
      title: String
      contentMaxWidthClass: String
      tableOfContents: [SdkMarkdownReferenceHeading]
      body: String
    }
    type SdkMarkdownReferenceHeading {
      value: String
      url: String
      depth: Int
    }
    type AgentSkill implements Node @dontInfer {
      product: String
      name: String
      description: String
      sourcePath: String
      mcpTools: [String]
    }
    type McpTool implements Node @dontInfer {
      name: String
      title: String
      summary: String
      category: String
      feature: String
    }
    type PostHogScopeObject implements Node @dontInfer {
      scopeObject: String
      name: String
      plural: String
      description: String
      group: String
      groupOrder: Int
      docsUrl: String
      organizationWide: Boolean
      actions: [PostHogScopeAction]
      writeRequires: PostHogScopeRequirement
    }
    type PostHogScopeAction {
      action: String
      scope: String
      oauth: Boolean
      warning: String
    }
    type PostHogScopeRequirement {
      scope: String
      reason: String
    }
    type PostHogSource implements Node @dontInfer {
      mdx: Mdx @link(by: "frontmatter.sourceId", from: "sourceId")
      sourceId: String
      name: String
      slug: String
      category: String
      icon_url: String
      docsUrl: String
      unreleased: Boolean
      featured: Boolean
      caption: String
      sourceFields: [PostHogSourceField]
      tables: [PostHogSourceTable]
      permissionsCaption: String
      featureFlag: String
    }
    type PostHogSourceField {
      name: String
      label: String
      type: String
      required: Boolean
      placeholder: String
      caption: String
    }
    type PostHogSourceTable {
      name: String
      label: String
      description: String
      sync_methods: [String]
      incremental_fields: [String]
      primary_keys: [String]
    }
    type SdkReferences implements Node {
      info: SdkReferencesInfo
      referenceId: String
      hogRef: String
      id: String
      categories: [String]
      classes: [SdkReferencesClass]
      types: [SdkReferencesType]
      version: String
    }
    type SdkReferencesInfo {
      description: String
      id: String
      specUrl: String
      slugPrefix: String
      title: String
      version: String
    }
    type SdkReferencesClass {
      description: String
      functions: [SdkReferencesFunction]
      id: String
      title: String
    }
    type SdkReferencesFunction {
      category: String
      description: String
      details: String
      examples: [SdkReferencesFunctionExample]
      id: String
      params: [SdkReferencesFunctionParam]
      path: String
      releaseTag: String
      showDocs: Boolean
      returnType: SdkReferencesFunctionReturnType
      title: String
    }
    type SdkReferencesFunctionExample {
      code: String
      name: String
      id: String
    }
    type SdkReferencesFunctionParam {
      description: String
      isOptional: Boolean
      name: String
      type: String
    }
    type SdkReferencesFunctionReturnType {
      id: String
      name: String
    }
    type SdkReferencesType {
      example: String
      id: String
      name: String
      path: String
      properties: [SdkReferencesTypeProperty]
    }
    type SdkReferencesTypeProperty {
      description: String
      name: String
      type: String
    }
    type GitHubStats implements Node {
      owner: String
      repo: String
      stars: Int
      forks: Int
      commits: Int
      contributors: Int
    }
    type ProductDataProductsAddons {
      legacy_product: Boolean
      no_billing_limit: Boolean
    }
    type ProductDataProducts {
      legacy_product: Boolean
      companion_of: String
      no_billing_limit: Boolean
    }
    type ProductDataProductsAddonsFeatures {
        category: String
        limit: String
        note: String
        entitlement_only: Boolean
        is_plan_default: Boolean
        unit: String
    }
    type ProductDataProductsAddonsPlansFeatures {
        category: String
        limit: String
        note: String
        entitlement_only: Boolean
        is_plan_default: Boolean
        unit: String
    }
    type ProductDataProductsPlansFeatures {
        category: String
        limit: String
        note: String
        entitlement_only: Boolean
        is_plan_default: Boolean
        unit: String
    }
    type SqueakTeam implements Node {
        tagline: String
        description: String
        createdAt: Date
    }
    type EventVenue {
        name: String
    }
    type EventLocation {
        label: String
        lat: Float
        lng: Float
        venue: EventVenue
    }
    type EventPartner {
        name: String
        url: String
    }
    type EventPhotoAttributes {
        url: String
    }
    type EventPhotoData {
        id: ID
        attributes: EventPhotoAttributes
    }
    type EventPhoto {
        data: [EventPhotoData]
    }
    type EventSpeakerAttributes {
        firstName: String
        lastName: String
    }
    type EventSpeakerData {
        attributes: EventSpeakerAttributes
    }
    type EventSpeaker {
        data: [EventSpeakerData]
    }
    type EventAttributes {
        name: String
        description: String
        date: Date
        startTime: String
        private: Boolean
        format: [String]
        audience: [String]
        speakerTopic: String
        attendees: Int
        vibeScore: Float
        video: String
        presentation: String
        link: String
        location: EventLocation
        partners: [EventPartner]
        photos: EventPhoto
        speakers: EventSpeaker
    }
    type Event implements Node {
        strapiID: Int
        attributes: EventAttributes
    }
    type ChangelogVideo implements Node {
        videoId: String!
        publishedAt: Date! @dateformat
        title: String!
    }
    type PostHogWorkflowTemplateCreatedBy {
        first_name: String
        last_name: String
    }
    type PostHogWorkflowTemplateFields {
        slug: String
    }
    type PostHogWorkflowTemplate implements Node {
        templateId: String
        name: String
        description: String
        image_url: String
        created_at: Date
        created_by: PostHogWorkflowTemplateCreatedBy
        fields: PostHogWorkflowTemplateFields
    }
    type ProductUsageStats implements Node {
        product: String
        unique_users: Int
        unique_orgs: Int
    }
    type McpLeaderboardRow {
        week: String!
        facet: String!
        grp: String
        label: String!
        calls_pct: Float
        users_pct: Float
        error_rate_pct: Float
        p50_ms: Float
        p95_ms: Float
        calls_index: Float
        users_index: Float
    }
    type McpLeaderboard implements Node @dontInfer {
        rows: [McpLeaderboardRow!]!
        fetchedAt: Date @dateformat
    }
    type ScaleTotals {
        rowsRead: Float!
        events: Float!
        logs: Float!
        flags: Float!
        mcp: Float!
        reports: Float!
        salesCalls: Float!
    }
    type ScaleQueryDurations {
        queries: Float!
        medianMs: Float!
        shareUnderOneSecond: Float!
        counts: [Float!]!
    }
    type ScaleLogOrgSizes {
        orgs: Float!
        shares: [Float!]!
    }
    type ScaleMcpClient {
        label: String!
        share: Float!
    }
    type ScaleLatency {
        hours: [String!]!
        median: [Float!]!
        p99: [Float!]!
    }
    type ScaleStatus {
        polledAt: String!
        eventLag: ScaleLatency!
        flagResponse: ScaleLatency!
    }
    type ScaleData implements Node @dontInfer {
        dayLabel: String!
        relativeDay: String!
        totals: ScaleTotals!
        logBytes: Float!
        rowsReadSeries: [Float!]!
        queryDurations: ScaleQueryDurations!
        logOrgSizes: ScaleLogOrgSizes!
        mcpClients: [ScaleMcpClient!]!
        status: ScaleStatus
    }
    type AIAdoptionPoint {
        month: String!
        share: Float
    }
    type AIAdoptionSeries {
        facet: String!
        label: String!
        points: [AIAdoptionPoint!]!
    }
    type AIAdoptionReport implements Node @dontInfer {
        series: [AIAdoptionSeries!]!
    }
    # searchContentId is how Algolia indexing (gatsby/algoliaConfig.js) joins a page to the MDX it
    # renders. Content templates must pass \`id\` in createPage context, or the page is invisible to search.
    type SitePage implements Node {
        searchContentId: String @proxy(from: "context.id")
    }
    type Tool implements Node @dontInfer {
        handle: String!
        name: String!
        description: String
        searchDescription: String
        searchTitle: String
        slug: String
        category: String
        status: String
        aliases: [String!]
    }
  `)
    createTypes([
        schema.buildObjectType({
            name: 'Mdx',
            interfaces: ['Node'],
            fields: {
                isFuture: {
                    type: 'Boolean!',
                    resolve: (source) => new Date(source.frontmatter.date) > new Date(),
                },
            },
        }),
        schema.buildObjectType({
            name: 'SqueakTeam',
            interfaces: ['Node'],
            fields: {
                objectives: {
                    type: 'Mdx',
                    resolve: async (source, _args, context) => {
                        if (!source?.slug) {
                            return null
                        }

                        return context.nodeModel.findOne({
                            type: 'Mdx',
                            query: {
                                filter: {
                                    fields: {
                                        slug: {
                                            eq: `/teams/${source.slug}/objectives`,
                                        },
                                    },
                                },
                            },
                        })
                    },
                },
            },
        }),
    ])

    createTypes(
        `
            type AchievementGroupIconAttributes {
              url: String
            }
            type AchievementGroupIconData {
              attributes: AchievementGroupIconAttributes
            }
            type AchievementGroupIcon {
              data: AchievementGroupIconData
            }
            type AchievementGroup implements Node {
              Title: String
              description: String
              tiered: Boolean
              icon: AchievementGroupIcon
            }
            type ShopifyCollection implements Node {
              handle: String!
              products: [ShopifyProduct!] @link(by: "shopifyId", from: "products.shopifyId")
            }
            type ShopifySelectedOption {
              name: String!
              value: String!
            }
            type ShopifyProductOption {
              name: String!
              shopifyId: String!
              values: [String!]!
            }
            type ShopifyMetafield implements Node {
              key: String!
              value: String!
              namespace: String!
            }
            type ShopifyProductVariant implements Node {
              availableForSale: Boolean!
              id: ID!
              media: [ShopifyMedia!]!
              price: Float!
              product: ShopifyProduct!
              sku: String
              shopifyId: String!
              title: String!
              selectedOptions: [ShopifySelectedOption!]!
              inventoryPolicy: String
            }
            type ShopifyImage {
              width: Int
              height: Int
              originalSrc: String

            }
            type ShopifyMediaPreviewImage {
              image: ShopifyImage
            }
            type ShopifyMedia {
              preview: ShopifyMediaPreviewImage
              mediaContentType: String!
            }
            type ShopifyMoneyV2 {
              amount: Float!
            }
            type ShopifyProductPriceRangeV2 {
              maxVariantPrice: ShopifyMoneyV2!
              minVariantPrice: ShopifyMoneyV2!
            }
            type ShopifyFeaturedImage {
              localFile: File
              width: Int
              height: Int
              originalSrc: String
            }
            type ShopifyProductCategory {
              id: String!
              name: String!
              level: Int!
              parentId: String
            }
            type ShopifyProduct implements Node {
              descriptionHtml: String
              description: String!
              featuredMedia: ShopifyMedia
              handle: String!
              id: ID!
              priceRangeV2: ShopifyProductPriceRangeV2!
              shopifyId: String!
              status: String!
              title: String!
              variants: [ShopifyProductVariant!]!
              media: [ShopifyMedia!]!
              metafields: [ShopifyMetafield!]!
              options: [ShopifyProductOption!]!
              tags: [String!]!
              totalInventory: Int!
              featuredImage: ShopifyImage @proxy(from: "featuredMedia.preview.image")
              imageProducts: [ShopifyProduct]
              createdAt: Date
              category: ShopifyProductCategory
            }
          `
    )
}
