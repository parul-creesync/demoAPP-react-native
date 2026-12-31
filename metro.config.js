const {
  withSentryConfig
} = require("@sentry/react-native/metro");
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const defaultConfig = getDefaultConfig(__dirname);
const { assetExts, sourceExts, blockList } = defaultConfig.resolver;

module.exports = withSentryConfig(mergeConfig(defaultConfig, {
  transformer: {
    babelTransformerPath: require.resolve('react-native-svg-transformer/react-native'),
  },
  resolver: {
    assetExts: assetExts.filter(ext => ext !== 'svg'),
    sourceExts: [...sourceExts, 'svg'],
    blockList: [].concat(
      blockList ?? [],
      /node_modules[\\/].*[\\/]android[\\/]build[\\/].*/,
    ),
  },
}));