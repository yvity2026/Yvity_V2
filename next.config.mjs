// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   reactCompiler: true,

//   webpack(config) {
//     //  Exclude SVG from default file loader
//     const fileLoaderRule = config.module.rules.find((rule) =>
//       rule.test?.test?.(".svg")
//     );

//     if (fileLoaderRule) {
//       fileLoaderRule.exclude = /\.svg$/i;
//     }

//     //  Add SVGR loader
//     config.module.rules.push({
//       test: /\.svg$/i,
//       use: ["@svgr/webpack"],
//     });

//     return config;
//   },
// };

// export default nextConfig;





/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
    allowedDevOrigins: ['192.168.1.53'],

  webpack(config) {
    const fileLoaderRule = config.module.rules.find((rule) =>
      rule.test?.test?.(".svg")
    );

    if (fileLoaderRule) {
      fileLoaderRule.exclude = /\.svg$/i;
    }

    config.module.rules.push({
      test: /\.svg$/i,
      use: ["@svgr/webpack"],
    });

    return config;
  },
};

export default nextConfig;