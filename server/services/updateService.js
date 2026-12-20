const https = require('https');
const pkg = require('../../package.json');

const REPO_OWNER = 'Alfart18';
const REPO_NAME = 'SysLoom';
const LATEST_RELEASE_API = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/releases/latest`;
const RELEASES_FALLBACK_URL = `https://github.com/${REPO_OWNER}/${REPO_NAME}/releases`;

const REQUEST_TIMEOUT_MS = 4000;
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 horas
const OFFLINE_CACHE_TTL_MS = 5 * 60 * 1000; // 5 min para reintentar antes si hubo error de red

let cachedResult = null;
let cacheExpiresAt = 0;

/**
 * Normaliza un string semver quitando prefijo "v" y espacios.
 */
function normalizeVersion(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/^v/i, '');
  return cleaned || null;
}

/**
 * Parsea un string semver (ej. "2.3.0" o "2.4.0-beta.1") en partes comparables.
 */
function parseSemver(version) {
  const normalized = normalizeVersion(version);
  if (!normalized) return null;

  const withoutBuild = normalized.split('+')[0];
  const [corePart, prereleasePart] = withoutBuild.split('-');
  const coreNums = corePart.split('.').map((n) => Number.parseInt(n, 10));

  if (coreNums.length === 0 || coreNums.some((n) => Number.isNaN(n) || n < 0)) {
    return null;
  }

  return {
    major: coreNums[0] || 0,
    minor: coreNums[1] || 0,
    patch: coreNums[2] || 0,
    prerelease: prereleasePart ? prereleasePart.split('.') : [],
  };
}

/**
 * Compara dos versiones semver.
 * Retorna: > 0 si a > b, < 0 si a < b, 0 si son iguales o inválidas.
 */
function compareSemver(a, b) {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (!pa || !pb) return 0;

  if (pa.major !== pb.major) return pa.major > pb.major ? 1 : -1;
  if (pa.minor !== pb.minor) return pa.minor > pb.minor ? 1 : -1;
  if (pa.patch !== pb.patch) return pa.patch > pb.patch ? 1 : -1;

  // Sin prerelease es mayor que con prerelease (ej. 2.4.0 > 2.4.0-rc.1)
  if (pa.prerelease.length === 0 && pb.prerelease.length > 0) return 1;
  if (pa.prerelease.length > 0 && pb.prerelease.length === 0) return -1;

  const len = Math.max(pa.prerelease.length, pb.prerelease.length);
  for (let i = 0; i < len; i += 1) {
    const idA = pa.prerelease[i];
    const idB = pb.prerelease[i];
    if (idA === undefined) return -1;
    if (idB === undefined) return 1;

    const numA = /^\d+$/.test(idA) ? Number.parseInt(idA, 10) : null;
    const numB = /^\d+$/.test(idB) ? Number.parseInt(idB, 10) : null;

    if (numA !== null && numB !== null) {
      if (numA !== numB) return numA > numB ? 1 : -1;
    } else if (idA !== idB) {
      return idA > idB ? 1 : -1;
    }
  }

  return 0;
}

/**
 * Ejecuta una petición HTTPS GET con timeout estricto y manejo de respuesta JSON.
 */
function fetchLatestReleaseJson(url, userAgent, redirectsLeft = 2) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (err, data) => {
      if (settled) return;
      settled = true;
      if (err) reject(err);
      else resolve(data);
    };

    const req = https.get(
      url,
      {
        headers: {
          'User-Agent': userAgent,
          Accept: 'application/vnd.github+json',
        },
      },
      (res) => {
        const statusCode = res.statusCode || 0;

        // Sigue redirecciones seguras dentro de github.com si ocurren
        if (
          (statusCode === 301 || statusCode === 302 || statusCode === 307 || statusCode === 308) &&
          res.headers.location &&
          redirectsLeft > 0
        ) {
          res.resume();
          fetchLatestReleaseJson(res.headers.location, userAgent, redirectsLeft - 1)
            .then((data) => finish(null, data))
            .catch((err) => finish(err));
          return;
        }

        let rawBody = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          rawBody += chunk;
          if (rawBody.length > 512 * 1024) {
            req.destroy(new Error('Response too large'));
          }
        });
        res.on('end', () => {
          let json = null;
          try {
            json = rawBody ? JSON.parse(rawBody) : null;
          } catch {
            json = null;
          }
          finish(null, { statusCode, json });
        });
      }
    );

    req.setTimeout(REQUEST_TIMEOUT_MS, () => {
      req.destroy(new Error('Request timed out'));
    });

    req.on('error', (err) => {
      finish(err);
    });
  });
}

/**
 * Consulta GitHub Releases para comprobar si existe una versión más reciente de SysLoom.
 * Nunca lanza excepciones; devuelve un resultado estable incluso offline o sin releases.
 */
async function checkForUpdates(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedResult && now < cacheExpiresAt) {
    return cachedResult;
  }

  const currentVersion = normalizeVersion(pkg.version) || '0.0.0';
  const checkedAt = new Date().toISOString();
  const userAgent = `SysLoom/${currentVersion}`;

  const fallbackResult = (offline) => ({
    currentVersion,
    latestVersion: null,
    hasUpdate: false,
    releaseUrl: RELEASES_FALLBACK_URL,
    releaseName: null,
    publishedAt: null,
    checkedAt,
    offline,
  });

  try {
    const { statusCode, json } = await fetchLatestReleaseJson(LATEST_RELEASE_API, userAgent);

    // 404: aún no existen releases publicados; 403/429: rate limit de GitHub API
    if (statusCode === 404 || statusCode === 403 || statusCode === 429) {
      const result = fallbackResult(false);
      cachedResult = result;
      cacheExpiresAt = Date.now() + (statusCode === 404 ? CACHE_TTL_MS : OFFLINE_CACHE_TTL_MS);
      return result;
    }

    if (statusCode < 200 || statusCode >= 300 || !json) {
      const result = fallbackResult(statusCode >= 500 || statusCode === 0);
      cachedResult = result;
      cacheExpiresAt = Date.now() + OFFLINE_CACHE_TTL_MS;
      return result;
    }

    const latestVersion = normalizeVersion(json.tag_name || json.name);
    const hasUpdate = Boolean(latestVersion && compareSemver(latestVersion, currentVersion) > 0);

    const result = {
      currentVersion,
      latestVersion,
      hasUpdate,
      releaseUrl: typeof json.html_url === 'string' && json.html_url ? json.html_url : RELEASES_FALLBACK_URL,
      releaseName: typeof json.name === 'string' && json.name.trim() ? json.name.trim() : json.tag_name || null,
      publishedAt: typeof json.published_at === 'string' ? json.published_at : null,
      checkedAt,
      offline: false,
    };

    cachedResult = result;
    cacheExpiresAt = Date.now() + CACHE_TTL_MS;
    return result;
  } catch {
    const result = fallbackResult(true);
    cachedResult = result;
    cacheExpiresAt = Date.now() + OFFLINE_CACHE_TTL_MS;
    return result;
  }
}

module.exports = {
  checkForUpdates,
  compareSemver,
};
