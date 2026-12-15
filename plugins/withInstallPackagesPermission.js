const { withAndroidManifest } = require('@expo/config-plugins');

const PERMISSION = 'android.permission.REQUEST_INSTALL_PACKAGES';

/**
 * Adiciona a permissão para o app abrir o instalador de APKs baixados
 * (autoatualização a partir das releases do GitHub). Sobrevive ao prebuild.
 */
function withInstallPackagesPermission(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults;
    const root = manifest.manifest;

    if (!root) return config;

    const permissions = root['uses-permission'] ?? [];
    const alreadyPresent = permissions.some((entry) => entry.$?.['android:name'] === PERMISSION);

    if (!alreadyPresent) {
      permissions.push({ $: { 'android:name': PERMISSION } });
      root['uses-permission'] = permissions;
    }

    return config;
  });
}

module.exports = withInstallPackagesPermission;
