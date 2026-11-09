import { parseProduct, groupProducts } from "@/utils/productGroup";

export function getMarkupPrice(id: string, price: number) {
  let hash = 0;
  const str = String(id || "");
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const percent = 30 + Math.abs(hash % 11); // 30-40%
  const rawOriginalPrice = price * (1 + percent / 100);
  
  // Round to nearest 50 and subtract 1 (e.g., 149, 199, 249, 299)
  let roundedOriginalPrice = Math.round(rawOriginalPrice / 50) * 50 - 1;
  
  // Ensure it's higher than the actual price
  if (roundedOriginalPrice <= price) {
    roundedOriginalPrice = Math.ceil(rawOriginalPrice / 10) * 10 - 1;
  }
  
  const discountPercent = Math.round(((roundedOriginalPrice - price) / roundedOriginalPrice) * 100);
  
  return {
    originalPrice: roundedOriginalPrice,
    discount: discountPercent
  };
}

export interface ProductDetails {
  id: string;
  name: string;
  rawName: string;
  price: number;
  originalPrice?: number;
  category: string;
  description: string;
  materials: string;
  sizes: string[];
  colors: string[];
  images: string[];
  // rating: number;
  // reviews: number;
  badge?: string;
  handle?: string;
}

export const mapRawProduct = (rawProduct: any): ProductDetails => {
  const parsed = parseProduct({ name: rawProduct.title, colors: rawProduct.colors });
  const priceVal = rawProduct.price || parseFloat(rawProduct.variants?.edges?.[0]?.node?.price?.amount || "0");
  const origPriceVal = rawProduct.originalPrice || (rawProduct.variants?.edges?.[0]?.node?.compareAtPrice ? parseFloat(rawProduct.variants?.edges?.[0]?.node?.compareAtPrice?.amount || "0") : undefined);
  return {
    id: rawProduct.id,
    name: parsed.baseName,
    rawName: rawProduct.title,
    price: priceVal,
    originalPrice: origPriceVal,
    category: rawProduct.category || "Tops",
    description: rawProduct.description || "",
    materials: rawProduct.materials || "100% Cotton. Premium quality.",
    sizes: rawProduct.sizes || ["XS - 36", "S - 38", "M - 40", "L - 42", "XL - 44", "XXL - 46"],
    colors: rawProduct.colors || ["#1E1E1E", "#1E1E1E"],
    images: rawProduct.images?.edges?.map((edge: any) => edge.node.url) || [rawProduct.image || ""],
    // rating: rawProduct.rating || 4.5,
    // reviews: rawProduct.reviews || 3448,
    badge: rawProduct.badge,
    handle: rawProduct.handle,
  };
};

export function getInitialMockup(rawProduct: any, mockupLookup: Record<string, any>) {
  if (!rawProduct) return undefined;
  const productType = rawProduct.productType || rawProduct.category || "Tee";
  let config = mockupLookup[productType];
  if (!config) {
    const lowerType = productType.toLowerCase();
    for (const [key, val] of Object.entries(mockupLookup)) {
      if (lowerType.includes(key.toLowerCase()) || key.toLowerCase().includes(lowerType)) {
        config = val;
        break;
      }
    }
  }
  if (!config && (productType.toLowerCase().includes("tee") || productType.toLowerCase().includes("t-shirt"))) {
    config = mockupLookup["Tee"];
  }
  return typeof config === "object" ? config.mockupImage : config;
}

export function computeVariations(rawProduct: any, allEdges: any[], mockupLookup: Record<string, any>) {
  if (!rawProduct || !allEdges?.length) return [];
  const allMapped = allEdges.map((edge: any) => {
    const node = edge.node;
    if (node.id === rawProduct.id) {
      return {
        id: rawProduct.id,
        name: rawProduct.title,
        handle: rawProduct.handle,
        price: parseFloat(rawProduct.variants?.edges?.[0]?.node?.price?.amount || "0"),
        originalPrice: parseFloat(rawProduct.variants?.edges?.[0]?.node?.compareAtPrice?.amount || "0") || undefined,
        image: rawProduct.images?.edges?.[0]?.node?.url || rawProduct.image || "",
        category: rawProduct.productType || rawProduct.category || "Tops",
        productType: rawProduct.productType || rawProduct.category || "Tops",
        productTypeConfig: rawProduct.productTypeConfig,
        metafieldProductType: rawProduct.metafieldProductType,
        productTypeConfiguration: rawProduct.productTypeConfiguration,
        variants: rawProduct.variants,
        createdAt: rawProduct.createdAt || node.createdAt || ""
      };
    }
    return {
      id: node.id,
      name: node.title,
      handle: node.handle,
      price: node.price || parseFloat(node.variants?.edges?.[0]?.node?.price?.amount || "0"),
      image: node.images?.edges?.[0]?.node?.url || "",
      category: node.productType || node.category || "Tops",
      productType: node.productType || node.category || "Tops",
      productTypeConfig: node.productTypeConfig,
      metafieldProductType: node.metafieldProductType,
      productTypeConfiguration: node.productTypeConfiguration,
      variants: node.variants,
      createdAt: node.createdAt || ""
    };
  });
  if (!allMapped.some((p: any) => p.id === rawProduct.id)) {
    allMapped.push({
      id: rawProduct.id,
      name: rawProduct.title,
      handle: rawProduct.handle,
      price: parseFloat(rawProduct.variants?.edges?.[0]?.node?.price?.amount || "0"),
      originalPrice: parseFloat(rawProduct.variants?.edges?.[0]?.node?.compareAtPrice?.amount || "0") || undefined,
      image: rawProduct.images?.edges?.[0]?.node?.url || rawProduct.image || "",
      category: rawProduct.productType || rawProduct.category || "Tops",
      productType: rawProduct.productType || rawProduct.category || "Tops",
      productTypeConfig: rawProduct.productTypeConfig,
      metafieldProductType: rawProduct.metafieldProductType,
      productTypeConfiguration: rawProduct.productTypeConfiguration,
      variants: rawProduct.variants,
      createdAt: rawProduct.createdAt || ""
    });
  }
  const grouped = groupProducts(allMapped, mockupLookup);
  const parsedCurrent = parseProduct({ name: rawProduct.title, colors: rawProduct.colors });
  const currentGroup = grouped.find(g => 
    g.colorVariants.some(v => v.id === rawProduct.id || (v.handle && rawProduct.handle && v.handle === rawProduct.handle)) ||
    (g.products && g.products.some((p: any) => p.id === rawProduct.id || (p.handle && rawProduct.handle && p.handle === rawProduct.handle))) ||
    (g.displayName && rawProduct.title && g.displayName.toLowerCase() === rawProduct.title.toLowerCase()) ||
    (parsedCurrent.baseName && g.name.toLowerCase() === parsedCurrent.baseName.toLowerCase())
  );
  if (!currentGroup) {
    const parsed = parseProduct({ name: rawProduct.title, colors: rawProduct.colors });
    return [{
      id: rawProduct.id,
      handle: rawProduct.handle,
      colorName: parsed.colorName || "Original",
      colorHex: parsed.colorHex || "#FFFFFF",
      image: rawProduct.images?.edges?.[0]?.node?.url || (Array.isArray(rawProduct.images) ? rawProduct.images[0] : rawProduct.image) || "",
      createdAt: rawProduct.createdAt || ""
    }];
  }
  const vars = currentGroup.colorVariants.map(v => ({
    id: v.id,
    handle: v.handle,
    colorName: v.colorName,
    colorHex: v.colorHex,
    image: v.image,
    createdAt: v.createdAt
  }));
  if (!vars.some(v => v.id === rawProduct.id)) {
    const parsed = parseProduct({ name: rawProduct.title, colors: rawProduct.colors });
    const matchIdx = vars.findIndex(v => v.colorHex.toLowerCase() === (parsed.colorHex || "").toLowerCase());
    const rep = {
      id: rawProduct.id,
      handle: rawProduct.handle,
      colorName: parsed.colorName || "Original",
      colorHex: parsed.colorHex || "#FFFFFF",
      image: rawProduct.images?.edges?.[0]?.node?.url || rawProduct.image || "",
      createdAt: rawProduct.createdAt || ""
    };
    if (matchIdx !== -1) {
      vars[matchIdx] = rep;
    } else {
      vars.push(rep);
    }
  }
  vars.sort((a, b) => {
    if (a.createdAt && b.createdAt) {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    return 0;
  });
  return vars;
}
