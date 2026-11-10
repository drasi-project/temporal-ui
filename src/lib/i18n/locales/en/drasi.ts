export const Namespace = 'drasi';

export const Strings = {
  namespace: 'Namespace',
  'back-workflows': 'Back to Workflows',
  'workspace-description':
    'Connect a source, query its changing data, then react with a workflow.',
  'sources-description':
    'Start with Temporal execution state or explore connectors from your configured catalogs. A source makes data available to continuous queries.',
  'configured-sources': 'Your sources',
  'sources-empty': 'Connect your first source',
  'sources-empty-description':
    'Explore available sources, inspect their schema, then create a source to start querying.',
  'discover-sources': 'Discover sources',
  'discovery-description':
    'Choose what you want to query. Inspect the data before you configure it.',
  'refresh-discovery': 'Refresh discovery',
  'capability-navigation-error':
    '{{area}} navigation permissions could not be checked.',
  'retry-capabilities': 'Retry navigation check',
  'built-in': 'Built in · no plugin required',
  'graph-schema': 'Graph-data schema',
  'graph-description':
    'Queryable labels and field paths, not connector settings. Identity fields live directly on the node; entity fields live under data.',
  'graph-labels': 'Graph labels',
  'graph-fields': 'fields',
  'field-path': 'Field path',
  'value-type': 'Type',
  optional: 'Optional',
  required: 'Required',
  'map-of': 'Map of',
  relationships: 'Relationships',
  'schema-notes': 'Encodings, scope and exclusions',
  'schema-version':
    'Version {{version}} · supplied by the Temporal execution-state contract',
  'external-graph-unavailable':
    'This connector does not supply graph-data documentation. Its configuration schema describes connection settings, not queryable tables or labels. Consult the source owner for its graph mapping.',
  'schema-source': 'Inspect source schema',
  'schema-select-source':
    'Select a readable source at its current pinned revision to inspect its graph-data schema. No schema is inferred from configuration or sample rows.',
  'use-temporal': 'Use Temporal execution state',
  'temporal-unavailable':
    'The built-in Temporal source is not enabled for this namespace.',
  'catalog-connectors': 'Catalog connectors',
  discovery: 'Discovery',
  'discovery-not-readiness':
    'These plugins come from administrator-configured catalogs. Discovery, verified installation, and observed loading are separate steps.',
  'discovery-denied':
    'Your permissions do not allow this metadata to be read. Ask an administrator for access.',
  'discovery-unavailable': 'Plugin discovery is not available on this server.',
  loading: 'Loading…',
  'no-connectors': 'No catalog connectors found',
  'no-connectors-description':
    'An administrator can configure a catalog. The built-in Temporal source does not need one.',
  'manage-plugins': 'Manage plugins',
  'plugin-setup': 'View plugin setup',
  'ask-admin': 'Ask an administrator to configure and verify the plugin.',
  'external-not-ready':
    'External source creation is not currently enabled for this namespace. You can still inspect this connector.',
  'compatibility-loading': 'Compatibility and loading details',
  'installation-intent': 'Installation record',
  recorded: 'Recorded',
  'not-recorded': 'Not recorded',
  'connector-incompatible': 'Incompatible',
  'connector-compatibility-unknown': 'Compatibility not reported',
  'connector-setup-required': 'Setup required',
  'connector-no-hosts': 'Loading not verified',
  'connector-not-loaded': 'Not loaded on all hosts',
  'connector-not-source': 'No supported source component',
  'connector-source-ready': 'Source component loaded',
  'plugin-identity-changed':
    'Plugin identity changed. Refresh discovery before configuring it.',
  'create-source': 'Create source',
  'edit-source': 'Edit source',
  'source-form-description':
    'Give this source an ID. Saving creates a configuration; Start requests the runtime to connect it.',
  'next-query': 'Next: query this source',
  'start-source-description':
    'Start the source and check its observed state. Create a query with this exact source revision; saving alone does not mean data is running.',
  'create-query': 'Create query',
  'queries-description':
    'Select your data first, then write a continuous query. Results change as the source changes.',
  'queries-empty': 'Turn your source data into results',
  'queries-empty-description':
    'Create a query from a source. Use its graph-data schema and a starter to find the fields you need.',
  'select-source-first': '1. Choose your source',
  'source-selection-description':
    'Selections pin the exact revision shown. Existing queries never silently switch to a newer source revision.',
  'no-query-sources':
    'No readable sources are available. Create a source first, or ask for permission to list sources.',
  'query-authoring': '2. Write your query',
  'query-options': 'Language, storage and pinned revisions',
  'query-options-description':
    'Revisions are immutable. Change a pin explicitly only when you intend to query that saved source version.',
  'query-starters': 'Start with a query',
  'starter-feedback-warning':
    'Temporal execution state also includes workflows started by watches. Before adding a recurring Start action, scope the query by workflow type so its output workflows cannot match the same query.',
  'starter-workflow-identities': 'Workflow identities',
  'starter-completed-workflows': 'Completed workflows',
  'starter-workflow-activities': 'Workflow activities',
  'apply-starter': 'Use this query',
  'replace-query': 'Replace your query text?',
  'replace-query-description':
    'Your current expression will be replaced. Source selections and revision pins will not change.',
  'confirm-replace-query': 'Replace query text',
  'keep-query': 'Keep my query',
  'preview-unavailable':
    'Live preview is not available from this server or for your permissions. Saving does not imply the query was previewed.',
  'handoff-invalid':
    'The source link is invalid. Select a source and its exact revision below.',
  'handoff-missing':
    'The linked source is not in your readable sources. No source was selected automatically.',
  'handoff-stale':
    'The linked source revision has changed. No newer revision was substituted; select the intended source explicitly.',
  'query-handoff-invalid':
    'The query link is invalid. Select a query and its exact revision below.',
  'query-handoff-missing':
    'The linked query is not in your readable queries. No query was selected automatically.',
  'query-handoff-stale':
    'The linked query revision has changed. No newer revision was substituted; select the intended query explicitly.',
  'watches-empty': 'React when query results change',
  'watches-empty-description':
    'Create a watch from a query to start or signal a workflow. Recurring watches ignore existing matches by default.',
  'watches-description':
    'Connect changing query results to workflow actions. Inspect actual delivery outcomes, not just accepted configuration.',
  'next-watch': 'Next: react to these results',
  'create-watch': 'Create watch',
  'start-query-description':
    'Start the query, then create a watch pinned to this revision. Workflow delivery is at least once with scoped deduplication.',
  sources: 'Sources',
  queries: 'Queries',
  watches: 'Watches',
  plugins: 'Plugins',
  title: 'Drasi',
  refresh: 'Refresh',
  create: 'Create',
  save: 'Save',
  name: 'ID',
  revision: 'Revision',
  status: 'Observed state',
  desired: 'Desired state',
  health: 'Health',
  details: 'Details',
  unknown: 'Unknown',
  select: 'Select',
  'new-source': 'New source',
  'new-query': 'New query',
  'new-watch': 'New watch',
  'no-resources': 'No resources found.',
  'load-more': 'Load more',
  'read-only': 'Write actions are disabled.',
  'not-allowed': 'This operation is not available or permitted.',
  unavailable: 'Drasi is not available for this namespace.',
  'load-error': 'Unable to load Drasi resources.',
  'operation-error': 'Operation failed.',
  accepted:
    'Control-plane change accepted. Observed readiness and delivery outcomes are reported separately.',
  'builtin-temporal': 'Temporal execution state',
  'builtin-description':
    'Built in: committed workflow, activity lifecycle, and timer state. Raw payloads and heartbeat streams are excluded. No plugin installation is required.',
  'source-type': 'Source type',
  external: 'External source',
  bootstrap: 'Bootstrap',
  'no-bootstrap': 'No bootstrap',
  component: 'Component',
  configuration: 'Configuration',
  'configuration-description':
    'Non-secret JSON configuration. Secret references are configured separately.',
  secrets: 'Secret references',
  'secrets-description':
    'Map schema field names to immutable provider, key, and version references. Never enter secret values.',
  schema: 'Schema',
  'validate-config': 'Validate configuration',
  'config-valid': 'Configuration is valid.',
  'invalid-config': 'Configuration does not match the plugin schema.',
  'unsupported-schema':
    'This schema cannot be edited safely. Only local references and declarative UI hints are supported.',
  'no-loaded-plugins':
    'No compatible components are observed loaded on all hosts. Discover, install, and load approved plugins in the cluster Plugins page.',
  'plugin-read-error':
    'Plugin metadata is unavailable. External source configuration cannot be edited without its schema.',
  source: 'Source',
  language: 'Language',
  expression: 'Query text',
  'state-store': 'State store',
  validate: 'Validate query',
  preview: 'Preview',
  'preview-limit': 'Preview row limit',
  'preview-description':
    'Bounded current results, not an atomic cross-source snapshot or a delivery outcome.',
  'query-valid': 'Query is valid.',
  'query-invalid': 'Query validation failed.',
  results: 'Results',
  truncated: 'Additional rows were omitted.',
  'source-revisions': 'Source revisions',
  'pinned-revision': 'Pinned revision',
  query: 'Query',
  trigger: 'Result change',
  enter: 'Enter',
  update: 'Update',
  leave: 'Leave',
  mode: 'Lifetime',
  recurring: 'Recurring',
  once: 'Once',
  'include-existing': 'Include existing matches',
  'initial-description':
    'Recurring watches ignore existing matches by default. One-shot ENTER watches match existing results immediately after consistent bootstrap.',
  'owner-workflow': 'Owner workflow ID',
  'owner-run': 'Owner run ID',
  deadline: 'Deadline',
  action: 'Workflow action',
  start: 'Start workflow',
  signal: 'Signal workflow',
  signalWithStart: 'Signal with start',
  'workflow-id': 'Workflow ID',
  'workflow-type': 'Workflow type',
  'task-queue': 'Task queue',
  'signal-name': 'Signal name',
  'run-id': 'Run ID (optional)',
  'signal-description':
    'An omitted run selects the current run once and freezes that target. Delivery never retargets a successor run.',
  'id-template': 'Use a literal ID or the sole supported {action_id} token.',
  input: 'JSON input arguments',
  'input-description':
    'A JSON array of arguments encoded as Temporal json/plain payloads. No browser plugin code is executed.',
  'omit-result': 'Omit result-change payload',
  'delivery-description':
    'Delivery is at least once with scoped deduplication, not exactly once.',
  'start-resource': 'Start',
  stop: 'Stop',
  pause: 'Pause',
  resume: 'Resume',
  cancel: 'Cancel',
  delete: 'Delete',
  reset: 'Reset watch',
  'confirm-delete': 'Confirm delete',
  'confirm-reset': 'Confirm destructive reset',
  'reset-description':
    'Reset starts a new output incarnation and may generate new actions. Choose existing-result behavior explicitly.',
  'cancel-confirm': 'Confirm cancellation',
  deliveries: 'Deliveries',
  attempts: 'Attempts',
  execution: 'Execution',
  'pending-deliveries': 'Pending deliveries',
  'accepted-output': 'Last accepted output',
  retry: 'Retry delivery',
  'acknowledge-ambiguous':
    'I accept that retrying an ambiguous outcome may duplicate a workflow effect.',
  'next-attempt': 'Next attempt',
  'updated-at': 'Observed at',
  'trusted-catalogs': 'Configured catalogs',
  search: 'Search',
  version: 'Version',
  digest: 'Pinned digest',
  platform: 'Platform',
  abi: 'ABI',
  sdk: 'SDK',
  core: 'Core',
  compatible: 'Compatible',
  incompatible: 'Incompatible',
  install: 'Install',
  load: 'Request host loading',
  installations: 'Installations',
  hosts: 'Host observations',
  'no-hosts': 'No host observations available. Loading has not been verified.',
  'load-requested': 'Loading requested',
  'restart-required':
    'Replacement requires a host restart; unsafe unloading is not supported.',
  'catalog-description':
    'Only administrator-configured OCI or local catalogs are searched. Plugin signatures are not required. Pinned digests and ABI, platform and version compatibility are still checked. Installation and loading requests are not proof of host loading. No arbitrary uploads or browser JavaScript.',
  'all-catalogs': 'All configured catalogs',
  'configuration-schema': 'Configuration schema',
  'schemas-unavailable':
    'Component schemas are unavailable until the binary passes digest and compatibility checks and is loaded on a native host.',
  edit: 'Edit',
  back: 'Back',
  discard: 'Discard draft',
  dirty: 'Unsaved changes',
  'cancel-edit': 'Cancel editing',
  conflict:
    'The resource may have changed. Refresh before editing again; retries preserve the original request identity.',
  'retained-spec': 'Saved specification',
} as const;
