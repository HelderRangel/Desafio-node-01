export function buildRoutePath(path) {
  const paramNames = [];
  const pathRegex = path
    .replace(/:([a-zA-Z_]\w*)/g, (_, key) => {
      paramNames.push(key);
      return `(?<${key}>[^/]+)`;
    })
    .replace(/\//g, "\\/");

  const regex = new RegExp(`^${pathRegex}(?:\\?(.*))?$`);
  return { regex, paramNames };
}
