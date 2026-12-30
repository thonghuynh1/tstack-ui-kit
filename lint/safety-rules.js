import noBooleanFlags from "./rules/no-boolean-flags.js";
import noComments from "./rules/no-comments.js";
import noPassThrough from "./rules/no-pass-through.js";
import noRawRmSync from "./rules/no-raw-rm-sync.js";
import noUnboundedFor from "./rules/no-unbounded-for.js";
import noUnsafeAs from "./rules/no-unsafe-as.js";

const safetyRules = {
  "no-boolean-flags": noBooleanFlags,
  "no-comments": noComments,
  "no-pass-through": noPassThrough,
  "no-raw-rm-sync": noRawRmSync,
  "no-unbounded-for": noUnboundedFor,
  "no-unsafe-as": noUnsafeAs,
};

export { safetyRules };
