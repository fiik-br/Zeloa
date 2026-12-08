const { withAndroidManifest } = require('@expo/config-plugins');

const PERMISSION = 'android.permission.REQUEST_INSTALL_PACKAGES';

/**
 * Adiciona a permissão para o app abrir o instalador de APKs baixados
 * (autoatualização a partir das releases do GitHub). Sobrevive ao prebuild.
 */
function withInstallPackagesPermission(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults;
    manifest['uses-permission'] = manifest['uses-permission'] ?? [];
    const alreadyPresent = manifest['uses-permission'].some(
      (entry) => entry.$?.['android:name'] === PERMISSION,
    );
    if (!alreadyPresent) {
      manifest['uses-permission'].push({ $: { 'android:name': PERMISSION } });
    }
    return config;
  });
}

module.exports = withInstallPackagesPermission;
