<?php
declare(strict_types=1);

const MOSAIC_GRID_SIZE = 25;
const MOSAIC_TILE_CODE_LENGTH = 8;

// Builds the absolute preview image URL for the current request.
function previewImageUrl(): string {
  $forwardedProtocol = explode(',', $_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')[0];
  $scheme = trim(strtolower($forwardedProtocol));
  if ($scheme !== 'http' && $scheme !== 'https') {
    $scheme = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' ? 'https' : 'http';
  }
  $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
  $directory = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/'));
  return "{$scheme}://{$host}" . rtrim($directory, '/') . '/preview.png';
}

// Returns the application shell with route-specific page metadata.
function sendAppShell(string $baseDirectory, array $metadata, string $path): never {
  $index = file_get_contents($baseDirectory . '/index.html');
  if ($index === false) {
    http_response_code(500);
    exit;
  }

  $title = resolveTitle($metadata, $path);
  $escapedTitle = htmlspecialchars($title, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
  $escapedPreviewImage = htmlspecialchars(previewImageUrl(), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
  $tags = implode('', [
    '<title>', $escapedTitle, '</title>',
    '<meta property="og:title" content="', $escapedTitle, '" />',
    '<meta property="og:image" content="', $escapedPreviewImage, '" />',
  ]);

  $document = preg_replace('/<title>.*?<\/title>/is', $tags, $index, 1, $count);
  if ($document === null || $count !== 1) {
    http_response_code(500);
    exit;
  }

  header('Content-Type: text/html; charset=utf-8');
  header('Vary: Accept-Encoding');
  echo $document;
  exit;
}

// Identifies a Help or Mosaic path section.
function sectionType(string $segment): ?string {
  if ($segment === 'h') {
    return 'h';
  }
  if ($segment === 'a') {
    return 'a';
  }
  if ($segment === 'm' || str_starts_with($segment, 'm:')) {
    return 'm';
  }
  return null;
}

// Returns a decoded path segment when it is valid.
function validatePathSegment(string $segment): string {
  try {
    $stem = rawurldecode($segment);
  } catch (Throwable) {
    return '';
  }
  return $stem === '' || preg_match('/[.\\\\\/]/u', $stem) === 1 ? '' : $stem;
}

// Maps a route segment to its candidate K-format files.
function parsePathSegment(string $segment): array {
  $parts = explode(':', $segment, 2);
  $namespace = count($parts) === 2 ? validatePathSegment($parts[0]) : '';
  $stem = validatePathSegment($parts[array_key_last($parts)]);
  if ($stem === '') {
    return [];
  }
  return $namespace === ''
    ? ["{$stem}.k"]
    : ["{$namespace}/index.k", "{$namespace}/{$stem}.k"];
}

// Builds the ordered list of files used by a route.
function routeFiles(array $segments): array {
  $explicitNamespaces = [];
  foreach ($segments as $segment) {
    $parts = explode(':', $segment, 2);
    if (count($parts) === 2 && count(parsePathSegment($segment)) === 2) {
      $namespace = validatePathSegment($parts[0]);
      if ($namespace !== '') {
        $explicitNamespaces[$namespace] = true;
      }
    }
  }

  $candidateFiles = [];
  foreach ($segments as $segment) {
    $files = parsePathSegment($segment);
    $stem = validatePathSegment($segment);
    if (
      $stem !== 'home'
      && $stem !== 'index'
      && !str_contains($segment, ':')
      && $files !== []
    ) {
      $namespaceFiles = parsePathSegment("{$segment}:home");
      if (isset($explicitNamespaces[$stem])) {
        array_pop($namespaceFiles);
      }
      $files = [...$files, ...$namespaceFiles];
    }
    $candidateFiles = [...$candidateFiles, ...$files];
  }
  $candidateFiles = array_values(array_unique(array_filter(
    $candidateFiles,
    static fn (string $file): bool => $file !== 'index.k',
  )));
  if ($segments === [] || $candidateFiles === []) {
    $candidateFiles[] = 'home.k';
  }
  return array_values(array_unique(['index.k', ...$candidateFiles]));
}

// Merges the metadata configuration for a route.
function routeConfig(array $metadata, array $segments): array {
  $defaults = is_array($metadata['defaults'] ?? null) ? $metadata['defaults'] : [];
  $files = is_array($metadata['files'] ?? null) ? $metadata['files'] : [];
  $config = $defaults;
  foreach (routeFiles($segments) as $file) {
    if (is_array($files[$file] ?? null)) {
      $config = [...$config, ...$files[$file]];
    }
  }
  return $config;
}

// Determines whether a Mosaic code contains valid tile coordinates and colors.
function validMosaicCode(string $code): bool {
  if ($code === '' || strlen($code) % MOSAIC_TILE_CODE_LENGTH !== 0) {
    return false;
  }
  for ($offset = 0; $offset < strlen($code); $offset += MOSAIC_TILE_CODE_LENGTH) {
    $tile = substr($code, $offset, MOSAIC_TILE_CODE_LENGTH);
    if (preg_match('/\A[0-9A-Za-z][0-9A-Za-z][0-9A-Fa-f]{6}\z/D', $tile) !== 1) {
      return false;
    }
    $x = intval($tile[0], 36);
    $y = intval($tile[1], 36);
    if (!is_int($x) || $x < 0 || $x >= MOSAIC_GRID_SIZE - ($y % 2) || $y < 0 || $y >= MOSAIC_GRID_SIZE) {
      return false;
    }
  }
  return true;
}

// Resolves the displayed title for a route.
function resolveTitle(array $metadata, string $path): string {
  $rawSegments = array_values(array_filter(
    explode('/', $path),
    static fn (string $segment): bool => $segment !== '' && !str_starts_with($segment, ':'),
  ));
  $segments = array_map('strtolower', $rawSegments);
  $sections = [];
  foreach ($segments as $index => $segment) {
    $type = sectionType($segment);
    if ($type !== null) {
      $sections[$index] = $type;
    }
  }
  $section = $sections === [] ? null : $sections[array_key_last($sections)];
  $dataSegments = array_values(array_filter(
    $segments,
    static fn (string $segment): bool => sectionType($segment) === null,
  ));
  $config = routeConfig($metadata, $dataSegments);
  if ($section === 'h') {
    $heading = is_string($config['helpHeading'] ?? null) ? $config['helpHeading'] : 'Help';
    return "Kwyjibo: {$heading}";
  }
  if ($section === 'a') {
    $heading = is_string($config['historyHeading'] ?? null) ? $config['historyHeading'] : 'Your Activity';
    return "Kwyjibo: {$heading}";
  }
  if ($section === 'm') {
    $lastSection = explode('/', strtolower($path));
    $mosaicSegment = array_values(array_filter($lastSection, static fn (string $segment): bool => sectionType($segment) === 'm'));
    $shared = $mosaicSegment !== [] && validMosaicCode(substr($mosaicSegment[array_key_last($mosaicSegment)], 2));
    $field = $shared ? 'sharedMosaicHeading' : 'mosaicHeading';
    $heading = is_string($config[$field] ?? null) ? $config[$field] : ($shared ? 'Shared Mosaic' : 'Your Mosaic');
    return "Kwyjibo: {$heading}";
  }

  $knownFile = false;
  $files = is_array($metadata['files'] ?? null) ? $metadata['files'] : [];
  foreach (routeFiles($dataSegments) as $file) {
    if ($file !== 'index.k' && array_key_exists($file, $files)) {
      $knownFile = true;
      break;
    }
  }
  $deckTitle = is_string($config['title'] ?? null) ? trim($config['title']) : '';
  if ($knownFile && $deckTitle !== '') {
    return "Kwyjibo: {$deckTitle}";
  }

  $fallbackSegments = array_values(array_filter(
    $rawSegments,
    static fn (string $segment): bool => sectionType(strtolower($segment)) === null,
  ));
  $fallback = preg_replace('/\A(?:k\/)+|\/+\z/i', '', implode('/', $fallbackSegments));
  return $fallback === '' ? 'Kwyjibo' : "Kwyjibo: {$fallback}";
}

$baseDirectory = __DIR__;
$mapPath = $baseDirectory . '/metadata-map.json';
$serializedMetadata = file_get_contents($mapPath);
$metadata = $serializedMetadata === false ? [] : json_decode($serializedMetadata, true);
if (!is_array($metadata)) {
  http_response_code(500);
  exit;
}

$requestPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$requestPath = is_string($requestPath) ? $requestPath : '/';
$scriptDirectory = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/metadata.php'));
$scriptDirectory = rtrim($scriptDirectory, '/');
if ($scriptDirectory !== '' && strncasecmp($requestPath, $scriptDirectory, strlen($scriptDirectory)) === 0) {
  $requestPath = substr($requestPath, strlen($scriptDirectory));
}

sendAppShell($baseDirectory, $metadata, trim($requestPath, '/'));
