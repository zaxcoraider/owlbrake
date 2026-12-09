// Signs release builds with the Owlbrake upload key when its details are present in
// ~/.gradle/gradle.properties (never in this repo). Without them, release falls back to the
// debug key, so anyone cloning the repo can still build an APK.
//
//   OWLBRAKE_UPLOAD_STORE_FILE=/absolute/path/owlbrake-upload.jks
//   OWLBRAKE_UPLOAD_STORE_PASSWORD=...
//   OWLBRAKE_UPLOAD_KEY_ALIAS=owlbrake
//   OWLBRAKE_UPLOAD_KEY_PASSWORD=...
const { withAppBuildGradle } = require('expo/config-plugins')

const MARK = '// owlbrake-release-signing'

function addReleaseSigning(g) {
  if (g.includes(MARK)) return g
  g = g.replace(
    /signingConfigs \{\n(\s+)debug \{/,
    `signingConfigs {
        ${MARK}
        release {
            if (project.hasProperty('OWLBRAKE_UPLOAD_STORE_FILE')) {
                storeFile file(OWLBRAKE_UPLOAD_STORE_FILE)
                storePassword OWLBRAKE_UPLOAD_STORE_PASSWORD
                keyAlias OWLBRAKE_UPLOAD_KEY_ALIAS
                keyPassword OWLBRAKE_UPLOAD_KEY_PASSWORD
            }
        }
$1debug {`,
  )
  // In the release buildType, use the upload key when configured.
  g = g.replace(
    /(release \{[^{}]*?)signingConfig signingConfigs\.debug/,
    `$1signingConfig project.hasProperty('OWLBRAKE_UPLOAD_STORE_FILE') ? signingConfigs.release : signingConfigs.debug`,
  )
  return g
}

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    cfg.modResults.contents = addReleaseSigning(cfg.modResults.contents)
    return cfg
  })
}
module.exports.addReleaseSigning = addReleaseSigning
