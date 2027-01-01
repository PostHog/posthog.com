export const fullstory = {
    name: 'Fullstory',
    key: 'fullstory',
    assets: {
        icon: '/images/competitors/fullstory.svg',
        comparisonArticle: '/compare/posthog-vs-fullstory',
    },
    products: {
        replay_vision: {
            available: true,
            features: {
                point_scanner: '10 per run',
                configurable_types: 'Fixed jobs (UI), schema via API',
                custom_prompt: 'API only, Enterprise/Advanced',
                yes_no_monitors: 'API only',
                classify_tag: 'Sentiment (UI), any label API-only',
                friction_score_trained: false,
                friction_score_custom: 'API only',
                theme_summary: '10 per run',
                nl_search: true,
                scheduled_runs: 'Fixed jobs only',
                sampling_controls: false,
                deep_link_citations: true,
                mobile_replay_ai: true,
                findings_events: 'Via API',
                insights_dashboards: false,
                feed_experiments: false,
                proactive_alerts: true,
                mcp_access: 'Not documented',
                rest_api: true,
                self_driving: false,
                share_recordings: true,
                embed_recordings: false,
                export_recordings: false,
                flag_interlinking: 'Self-instrumented',
                product_analytics_platform: true,
                pii_redaction: true,
                ai_pricing: 'Tier + add-on',
            },
        },
        heatmaps: {
            available: true,
            features: {
                clickmaps: true,
                dead_taps: true,
                heatmaps: true,
                rage_clicks: true,
                rage_taps: true,
                scrollmaps: true,
                movement_maps: true,
            },
        },
        product_analytics: {
            available: true,
            features: {
                actions: true,
                advertising_analytics: false,
                ai_analysis: true,
                autocapture: true,
                cohorts: true,
                conversion_funnels: true,
                custom_events: true,
                custom_properties: true,
                monetization_analytics: false,
                predictive_insights: false,
                real_time_view: false,
                toolbar: false,
                user_profiles: true,
                insights: {
                    available: true,
                    features: {
                        formula_mode: false,
                        ready_made_insight_types: true,
                        sampling: false,
                        sql_editor: false,
                    },
                    alerts: true,
                },
                trends: {
                    available: true,
                    features: {},
                },
                funnels: {
                    available: true,
                    features: {
                        correlation_analysis: false,
                    },
                },
                retention: {
                    available: true,
                    features: {},
                },
                user_paths: {
                    available: true,
                    features: {},
                },
                lifecycle: {
                    available: false,
                    features: {},
                },
                stickiness: {
                    available: false,
                    features: {},
                },
                group_analytics: {
                    available: false,
                    features: {},
                },
            },
        },
        web_analytics: {
            available: false,
            features: {
                clickmaps: true,
                heatmaps: true,
                scrollmaps: true,
                movement_maps: true,
            },
        },
        session_replay: {
            available: true,
            beta: false,
            pricing: {
                free_tier: '30,000 sessions per month',
            },
            features: {
                ai_summaries: 'Advanced and Enterprise',
                canvas_recording: 'Limited, paid plans only',
                chat_with_recordings: false,
                // https://help.fullstory.com/hc/en-us/articles/360020623854-Is-it-possible-to-rate-limit-or-sample-with-Fullstory
                conditional_recording: false,
                // https://help.fullstory.com/hc/en-us/articles/24730772415511-Native-Mobile-Crash-Error-Reporting
                crash_reports: 'Android, plus iOS and Flutter with extra setup',
                event_timeline: true,
                export_to_json: true,
                export_to_video: false,
                filter_by_user_or_event: true,
                identity_detection: true,
                iframe_recording: true,
                minimum_duration: false,
                movement_maps: true,
                notes_on_replays: true,
                playlists: true,
                privacy_masking: true,
                retention_policy: '12 months',
                screenshot_mode: false,
                search_by_network: true,
                share_replays: true,
                single_page_app: true,
                target_by_feature_flag: false,
                target_by_sample: true,
                target_by_url: true,
                wireframe_mode: false,
            },
            platform_support: {
                features: {
                    web_app_recordings: true,
                    // https://help.fullstory.com/hc/en-us/articles/360020623114-Does-Fullstory-work-with-native-mobile-apps
                    mobile_app_recordings: 'Add-on',
                    ios_recordings: 'Add-on',
                    android_recordings: 'Add-on',
                    react_native_recordings: 'Add-on',
                    flutter_recordings: 'Add-on',
                },
            },
            analysis: {
                features: {
                    console_logs: 'Paid plans only',
                    dead_taps: true,
                    dom_explorer: false,
                    heatmaps: true,
                    network_monitor: 'Paid plans only',
                    performance_monitoring: true,
                    rage_clicks: true,
                    rage_taps: true,
                },
            },
        },
        feature_flags: {
            available: false,
        },
        surveys: {
            available: 'Add-on',
            platforms: {
                features: {
                    web: true,
                    mobile: false,
                },
            },
        },
        experiments: {
            available: false,
            features: {
                no_code_experiments: false,
            },
            targeting: {
                features: {
                    custom_targeting: false,
                },
            },
            implementation: {
                features: {
                    multivariate_testing: false,
                },
            },
            supported_tests: {
                features: {
                    multi_armed_bandit: false,
                },
            },
        },
        error_tracking: {
            available: 'Replay errors and mobile crash reports',
            features: {
                issue_management: false,
                performance_monitoring: false,
                stack_tracing: true, // https://help.fullstory.com/hc/en-us/articles/360020828533-How-do-I-use-the-Fullstory-Console
            },
        },
        dashboards: {
            available: true,
        },
        logs: {
            available: false,
        },
        workflows: {
            available: false,
        },
        data_warehouse: {
            available: false,
        },
        ai_observability: {
            available: false,
        },
    },
    platform: {
        deployment: {
            open_source: false,
            reverse_proxy: true,
            self_host: false,
            eu_hosting: true,
        },
        pricing: {
            free_tier: true,
            self_serve: false,
            transparent_pricing: false,
            usage_based_pricing: true,
        },
        // https://help.fullstory.com/hc/en-us/sections/360003790653-Supported-Integrations
        // https://directory.fullstory.com/integrations
        integrations: {
            azure_blob: true,
            bigquery: true,
            community_integrations: false,
            customer_io: false,
            datadog: false,
            exports: true,
            gcs: true,
            google_ads: false,
            hubspot: false,
            imports: false,
            intercom: true,
            microsoft_teams: true,
            redshift: true,
            rudderstack: true,
            s3: true,
            salesforce: true,
            segment: true,
            slack: true,
            snowflake: true,
            sentry: true,
            stripe: false,
            zapier: true,
            zendesk: true,
        },
        developer: {
            api: true,
            cross_domain_tracking: true,
            server_side_sdks: true,
        },
        tools: {
            cms: '',
            notebooks: false,
            project_management_tools: '',
            ai_assistant: true,
        },
        security: {
            cookieless_tracking: false,
            data_anonymization: true,
            gdpr_ready: true,
            hipaa_ready: true,
            history_audit_logs: false,
            saml_sso: 'Enterprise',
            soc2_certified: true,
            two_factor_auth: true,
            user_privacy_options: true,
        },
    },
    pricing: {
        model: 'Usage-based',
    },
}
