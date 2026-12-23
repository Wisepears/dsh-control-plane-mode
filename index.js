/**
 * Host half of the bundle.
 *
 * The mode itself is declarative and lives in cordis.patch.yml. The browser
 * half is client.js. This Host plugin registers no tool, prompt section, or
 * session event; it only lets the bundle carry its Client module.
 */
export function apply() {}
