type Attribute = { key: string; value: string };
export function matchingCartLine<T extends { node: { id: string; merchandise: { id: string }; attributes?: Attribute[] } }>(lines: T[], variantId: string, attributes: Attribute[] = []): T | undefined {
  const key = (values: Attribute[] = []) => JSON.stringify([...values].sort((a, b) => a.key.localeCompare(b.key) || a.value.localeCompare(b.value)));
  return lines.find(({ node }) => node.merchandise.id === variantId && key(node.attributes) === key(attributes));
}
