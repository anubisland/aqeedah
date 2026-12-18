// يسمح بتغيير المسار الأساسي عند البناء: BASE_PATH=/ للنطاق الخاص، والافتراضي /aqeedah لـ GitHub Pages.
module.exports = ({ config }) => {
  const base = process.env.BASE_PATH ?? '/aqeedah';
  return {
    ...config,
    experiments: { ...config.experiments, baseUrl: base === '/' ? '' : base.replace(/\/$/, '') },
  };
};
