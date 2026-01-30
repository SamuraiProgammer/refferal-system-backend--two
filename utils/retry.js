const pRetry = require("p-retry").default;

async function withRetry(fn, opts = {}) {
  return pRetry(fn, {
    retries: opts.retries ?? 5,
    factor: opts.factor ?? 2,
    minTimeout: opts.minTimeout ?? 1500,
    maxTimeout: opts.maxTimeout ?? 20000,
    onFailedAttempt: (error) => {
      console.warn(
        `Retry ${error.attemptNumber} failed. ${error.retriesLeft} retries left. Reason: ${error.message}`
      );
    },
  });
}

module.exports = { withRetry };