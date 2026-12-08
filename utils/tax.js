// India GST on a night's tariff (rates from 22 Sep 2025)
const SLAB = 7500;

const round = amount => Math.round(amount * 100) / 100;

function gstRate(nightly, country) {
    if (String(country || "").trim().toLowerCase() !== "india") return 0;
    return nightly <= SLAB ? 0.05 : 0.18;
}

const gstOn = (nightly, country) => round(nightly * gstRate(nightly, country));
const withTax = (nightly, country) => round(nightly + gstOn(nightly, country));

module.exports = { round, gstRate, gstOn, withTax };
