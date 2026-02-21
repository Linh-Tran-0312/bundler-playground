const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = (env, { mode }) => ({
  entry: './src/main.jsx',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: mode === 'production' ? 'assets/[name]-[contenthash:8].js' : 'assets/[name].js',
    chunkFilename: mode === 'production' ? 'assets/[name]-[contenthash:8].js' : 'assets/[name].js',
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.jsx?$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: ['@babel/preset-env', ['@babel/preset-react', { runtime: 'automatic' }]],
          },
        },
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
    ],
  },
  resolve: {
    extensions: ['.js', '.jsx'],
  },
  optimization: {
    // By default Webpack inlines the PageB module into the PageA chunk (ChildOfA
    // statically imports it). So the PageB-xxx.js chunk only loads when you
    // navigate to Page B. No splitChunks needed for this repro.
    splitChunks: { cacheGroups: {} },
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './index.webpack.html',
      title: 'Tree-shaking repro: cross-chunk import',
    }),
  ],
  devServer: {
    port: 4173,
    hot: true,
  },
  devtool: mode === 'development' ? 'eval-source-map' : false,
});
