const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

module.exports.escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ENTITIES[char]);
