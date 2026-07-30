const blocklist = new Set();

const addToBlocklist = (token) => {
    blocklist.add(token);
};

const isTokenBlocklisted = (token) => {
    return blocklist.has(token);
};

module.exports = {
    addToBlocklist,
    isTokenBlocklisted
};
