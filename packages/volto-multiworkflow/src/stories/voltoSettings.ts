/**
 * The Volto settings the workflow control reads, which Volto's test setup
 * leaves out: the colours of the workflow states. A test that renders the
 * control, or its stories, imports this module before anything else.
 */
import config from '@plone/volto/registry';
import { workflowMapping } from '@plone/volto/config/Workflows';

config.settings.workflowMapping = workflowMapping;
