// app.json holds the settings. The public demo site (.github/workflows/pages.yml) is served from a sub-path,
// so its build passes WEB_BASE_URL=/shiriel-app. Every other build is unchanged.
module.exports = ({ config }) => {
  const baseUrl = process.env.WEB_BASE_URL;
  return baseUrl ? { ...config, experiments: { ...config.experiments, baseUrl } } : config;
};
