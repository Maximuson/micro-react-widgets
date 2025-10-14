const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");

module.exports = {
  entry: {
    vendors: [
      "react",
      "react-dom",
      "@xstate/store",
      "./src/shared/index.js" // import all shared code
    ],
    main: { import: "./src/main.js", dependOn: "vendors" },
  },
  mode: "production", // change to development if needed
  output: {
    filename: "[name].bundle.js",
    chunkFilename: "[name].chunk.js",
    path: path.resolve(__dirname, "dist"),
    publicPath: "/dist/",
    clean: true,
  },
  resolve: {
    extensions: [".js", ".jsx"],
    alias: {
      "@shared": path.resolve(__dirname, "src/shared"),
      "@widgets": path.resolve(__dirname, "src/widgets"),
    },
  },
  module: {
    rules: [
      { test: /\.jsx?$/, exclude: /node_modules/, use: "babel-loader" },
      {
        test: /\.css$/i,
        use: ["style-loader", "css-loader", "postcss-loader"],
      },
      { test: /\.json$/, type: "json" },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: "./public/index.html",
      inject: "body",
      chunksSortMode: "manual",
      chunks: ["runtime", "vendors", "main"],
      scriptLoading: "defer",
    }),
  ],
  optimization: {
    runtimeChunk: "single",
    splitChunks: {
      chunks: "all",
      cacheGroups: {
        widgets: {
          test: /[\\/]src[\\/]widgets[\\/]/,
          name(module) {
            const match = module.context.match(/widgets[\\/](.*)/);
            return match ? match[1] : "widget";
          },
          chunks: "all",
          enforce: true,
        },
      },
    },
  },
  devServer: {
    static: "./dist",
    port: 3000,
    hot: true,
  },
};
