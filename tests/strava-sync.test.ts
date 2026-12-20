import { strict as assert } from "node:assert";
import { stravaActivityId, stravaTokenNeedsRefresh } from "../src/lib/strava";

assert.equal(stravaActivityId("user-1", 12345), "strava:user-1:12345");
assert.equal(stravaActivityId("user-1", 12345), stravaActivityId("user-1", 12345));
assert.notEqual(stravaActivityId("user-1", 12345), stravaActivityId("user-2", 12345));
assert.equal(stravaTokenNeedsRefresh(100, 40_000), true);
assert.equal(stravaTokenNeedsRefresh(200, 40_000), false);
assert.equal(stravaTokenNeedsRefresh(null, 40_000), true);
console.log("Strava identity and expiry tests passed");
