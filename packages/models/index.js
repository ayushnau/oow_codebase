const { User, OtpToken } = require("./src/user");
const {
  OtpToken: OtpTokenModel,
  RefreshToken,
  Item,
  ItemVariant,
  AddonGroup,
  AddonItem,
  ProductOption,
  Category,
  Store,
  StoreConfig,
  PosKeyMapping,
} = require("./src/models");

module.exports = {
  // From user.js
  User,
  OtpToken,

  // From models.js
  OtpTokenModel,
  RefreshToken,
  Item,
  ItemVariant,
  AddonGroup,
  AddonItem,
  ProductOption,
  Category,
  Store,
  StoreConfig,
  PosKeyMapping,
};
