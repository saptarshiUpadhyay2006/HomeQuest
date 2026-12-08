// escape < so the data can't close the script tag
module.exports = (value) => JSON.stringify(value ?? null)
    .replace(/</g, "\\u003c");
