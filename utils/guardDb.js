// stop seed/migrate scripts hitting the hosted db by accident
module.exports = (dbUrl) => {
    if (!dbUrl) throw new Error("ATLASDB_URL is not set.");
    const local = /^mongodb:\/\/([^@/]*@)?(localhost|127\.0\.0\.1)(:\d+)?([/?]|$)/.test(dbUrl);
    if (!local && !process.argv.includes("--allow-remote")) {
        throw new Error("Refusing to modify a non-local database. Re-run with --allow-remote if you mean to.");
    }
};
