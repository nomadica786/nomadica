"use client";
import { useState, useEffect, useCallback, useMemo, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { api } from "@/components/api/api";
import { PageLoader } from "@/components/ui/PageLoader";
import { ProductCarouselSection } from "@/components/shop/ProductCarouselSection";
import { parseProduct, groupProducts } from "@/utils/productGroup";
import { useAuth, getStoredAuth } from "@/utils/hooks/useAuth";
import {
  type ProductDetails,
  getMarkupPrice,
  mapRawProduct,
  getInitialMockup,
  computeVariations,
} from "@/components/product-detail/productDetailUtils";
import { ProductGallery } from "@/components/product-detail/ProductGallery";
import { ProductInfoHeader } from "@/components/product-detail/ProductInfoHeader";
import { SizeColorSelector } from "@/components/product-detail/SizeColorSelector";
import { PurchaseActions } from "@/components/product-detail/PurchaseActions";
import { ProductAccordions } from "@/components/product-detail/ProductAccordions";
import { ProductLightbox } from "@/components/product-detail/ProductLightbox";
import { LoginPromptModal } from "@/components/product-detail/LoginPromptModal";

interface ProductDetailClientProps {
  initialProduct?: any;
  initialAllEdges?: any[];
  initialMockupLookup?: Record<string, any>;
}

// Module-level cache for grouped color variations so they are instantly available across navigations in stable order
const cachedVariationsByGroup: Record<string, any[]> = {};

export function ProductDetailContent({ initialProduct, initialAllEdges, initialMockupLookup }: ProductDetailClientProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const queryHandle = searchParams.get("handle");

  const [mockupLookupState, setMockupLookupState] = useState<Record<string, any>>(() => initialMockupLookup || {});
  const [allProductsList, setAllProductsList] = useState<any[]>(() => {
    const list = initialAllEdges?.map((e: any) => e.node || e) || [];
    if (initialProduct && !list.some((p: any) => p.id === initialProduct.id)) {
      list.push(initialProduct);
    }
    return list;
  });

  const [product, setProduct] = useState<ProductDetails | null>(() => {
    if (!initialProduct) return null;
    const mapped = mapRawProduct(initialProduct);
    const mock = getInitialMockup(initialProduct, initialMockupLookup || {});
    if (mock) {
      const filtered = (mapped.images || []).filter(img => img !== mock);
      const actualImg = initialProduct.image || initialProduct.images?.edges?.[0]?.node?.url || "";
      if (filtered.length === 0 && actualImg) {
        filtered.push(actualImg);
      }
      mapped.images = [mock, ...filtered];
    }
    return mapped;
  });
  const [variants, setVariants] = useState<any[]>(() => {
    return initialProduct?.variants?.edges?.map((edge: any) => edge.node) || [];
  });
  const [loading, setLoading] = useState(() => !initialProduct);
  const hasUserClickedMockup = useRef(false);
  const [selectedImage, setSelectedImage] = useState<number>(() => {
    if (!initialProduct) return 0;
    const mock = getInitialMockup(initialProduct, initialMockupLookup || {});
    return mock ? 1 : 0;
  });
  const [selectedSize, setSelectedSize] = useState("XS - 36");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [cartAdding, setCartAdding] = useState(false);
  const [loginPromptType, setLoginPromptType] = useState<"cart" | "wishlist" | null>(null);
  const initialGroupKey = (initialProduct?.productType || initialProduct?.category || "Tee").toLowerCase();
  const [colorVariations, setColorVariations] = useState<any[]>(() => {
    if (initialProduct && initialAllEdges && initialAllEdges.length > 0) {
      const computed = computeVariations(initialProduct, initialAllEdges, initialMockupLookup || {});
      if (computed.length > 0) {
        cachedVariationsByGroup[initialGroupKey] = computed;
        return computed;
      }
    }
    return cachedVariationsByGroup[initialGroupKey] || [];
  });
  const [hoveredColorImage, setHoveredColorImage] = useState<string | null>(null);
  const [hoveredSwatchId, setHoveredSwatchId] = useState<string | null>(null);
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [relatedActiveVariants, setRelatedActiveVariants] = useState<Record<string, any>>({});
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxVariantIndex, setLightboxVariantIndex] = useState(0);

  // Unique color variations strictly deduplicated by id and colorHex
  const uniqueColorVariations = colorVariations.filter(
    (v, idx, arr) =>
      arr.findIndex(
        (other) =>
          other.id === v.id ||
          (other.colorHex && v.colorHex && other.colorHex.toLowerCase() === v.colorHex.toLowerCase())
      ) === idx
  );

  const isVariantActive = useCallback((v: any) => {
    if (!v) return false;
    if (product?.id && v.id) {
      if (v.id === product.id) return true;
      const vNum = String(v.id).replace(/\D/g, "");
      const pNum = String(product.id).replace(/\D/g, "");
      if (vNum && pNum && vNum === pNum) return true;
    }
    if (product?.handle && v.handle && v.handle.toLowerCase() === product.handle.toLowerCase()) {
      return true;
    }
    return false;
  }, [product?.id, product?.handle]);

  const activeVariant = uniqueColorVariations.find(isVariantActive) || uniqueColorVariations[0];
  const currentVariantId = activeVariant?.id || product?.id;

  const currentMockupImg = useMemo(() => {
    return getInitialMockup(product || initialProduct, mockupLookupState);
  }, [product, initialProduct, mockupLookupState]);

  const hasMockup = !!(currentMockupImg && product?.images && product.images.length > 1 && product.images[0] === currentMockupImg);
  const isViewingMockup = hasMockup && hasUserClickedMockup.current && selectedImage === 0;

  const activeDisplayImage = hoveredColorImage ||
    (isViewingMockup
      ? (product?.images?.[0] || activeVariant?.image || "")
      : ((selectedImage > 1 && product?.images?.[selectedImage]) || activeVariant?.image || (product?.images && product.images.length > 1 ? product.images[1] : product?.images?.[0]) || ""));

  const lightboxImages = useMemo(() => {
    const list: string[] = [];
    if (product?.images && product.images.length > 0) {
      for (const img of product.images) {
        if (img && !list.includes(img)) list.push(img);
      }
    }
    for (const v of uniqueColorVariations) {
      if (v.image && !list.includes(v.image)) {
        list.push(v.image);
      }
    }
    return list;
  }, [product?.images, uniqueColorVariations]);

  useEffect(() => {
    const initOrFetchProduct = async () => {
      if (initialProduct) {
        const mapped = mapRawProduct(initialProduct);
        await loadVariationsAndRelated(initialProduct, mapped);
      } else {
        setLoading(true);
        try {
          let res;
          if (queryHandle) {
            res = await api.products.getByHandle(queryHandle);
          } else {
            res = await api.products.get(id || "1");
          }

          const rawProduct = res?.product || res?.productByHandle;
          if (rawProduct) {
            const mapped = mapRawProduct(rawProduct);
            const mock = getInitialMockup(rawProduct, mockupLookupState);
            setProduct(mapped);
            setVariants(rawProduct.variants?.edges?.map((edge: any) => edge.node) || []);
            setSelectedColor(mapped.colors[0] || "");
            setSelectedSize("S - 38");
            setSelectedImage(mock ? 1 : 0);
            setLoading(false);
            
            await loadVariationsAndRelated(rawProduct, mapped);
          }
        } catch (err) {
          console.error("Failed to load product details:", err);
          setLoading(false);
        }
      }
    };

    const loadVariationsAndRelated = async (rawProduct: any, mappedProduct: ProductDetails) => {
      try {
        const [allRes, mockupsRes] = await Promise.all([
          api.products.list(50),
          api.mockups.get().catch(() => ({ mockups: {} }))
        ]);
        const mockupLookup = mockupsRes?.mockups || initialMockupLookup || {};
        setMockupLookupState(mockupLookup);
        const allEdges = allRes?.products?.edges || initialAllEdges || [];
        const mappedList = allEdges.map((e: any) => e.node || e);
        if (rawProduct && !mappedList.some((p: any) => p.id === rawProduct.id)) {
          mappedList.push(rawProduct);
        }
        setAllProductsList(mappedList);
        
        // Map all products preserving their natural, stable catalog order from allEdges
        const allMappedForGroup = allEdges.map((edge: any) => {
          const node = edge.node;
          if (node.id === rawProduct.id) {
            return {
              id: rawProduct.id,
              name: rawProduct.title,
              handle: rawProduct.handle,
              price: mappedProduct.price,
              originalPrice: mappedProduct.originalPrice,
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

        if (!allMappedForGroup.some((p: any) => p.id === rawProduct.id)) {
          allMappedForGroup.push({
            id: rawProduct.id,
            name: rawProduct.title,
            handle: rawProduct.handle,
            price: mappedProduct.price,
            originalPrice: mappedProduct.originalPrice,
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

        const groupedCombined = groupProducts(allMappedForGroup, mockupLookup);

        const currentGroup = groupedCombined.find(g => 
          g.colorVariants.some(v => v.id === rawProduct.id || (v.handle && rawProduct.handle && v.handle === rawProduct.handle)) ||
          (g.products && g.products.some((p: any) => p.id === rawProduct.id || (p.handle && rawProduct.handle && p.handle === rawProduct.handle))) ||
          (g.displayName && rawProduct.title && g.displayName.toLowerCase() === rawProduct.title.toLowerCase()) ||
          g.productType?.toLowerCase() === (rawProduct.productType || rawProduct.category || "").toLowerCase()
        );
        const baseName = currentGroup ? currentGroup.name : mappedProduct.name;

        if (baseName) {
          setProduct(prev => prev ? { ...prev, name: baseName } : null);
        }

        let variations = currentGroup
          ? currentGroup.colorVariants.map(v => ({
              id: v.id,
              handle: v.handle,
              colorName: v.colorName,
              colorHex: v.colorHex,
              image: v.image,
              createdAt: v.createdAt
            }))
          : [];

        if (!variations.some(v => v.id === rawProduct.id)) {
          const parsed = parseProduct({ name: rawProduct.title, colors: rawProduct.colors });
          const matchIdx = variations.findIndex(v => v.colorHex.toLowerCase() === (parsed.colorHex || "").toLowerCase());
          const rep = {
            id: rawProduct.id,
            handle: rawProduct.handle,
            colorName: parsed.colorName || "Original",
            colorHex: parsed.colorHex || "#FFFFFF",
            image: rawProduct.images?.edges?.[0]?.node?.url || rawProduct.image || "",
            createdAt: rawProduct.createdAt || ""
          };
          if (matchIdx !== -1) {
            variations[matchIdx] = rep;
          } else {
            variations.push(rep);
          }
        }

        // Stable sort by createdAt ascending so the index of each variant NEVER changes on click
        variations.sort((a, b) => {
          if (a.createdAt && b.createdAt) {
            return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          }
          return 0;
        });

        if (variations.length === 0) {
          const parsed = parseProduct({ name: rawProduct.title, colors: rawProduct.colors });
          variations.push({
            id: rawProduct.id,
            handle: rawProduct.handle,
            colorName: parsed.colorName || "Original",
            colorHex: parsed.colorHex || "#FFFFFF",
            image: rawProduct.images?.edges?.[0]?.node?.url || rawProduct.image || "",
            createdAt: rawProduct.createdAt || ""
          });
        }

        const groupKey = (rawProduct.productType || rawProduct.category || "Tee").toLowerCase();
        cachedVariationsByGroup[groupKey] = variations;
        setColorVariations(variations);

        // Ensure mock image is always the first image
        const productTypeKey = rawProduct.productType || rawProduct.category || "Tee";
        const mockupConfig = mockupLookup[productTypeKey] || mockupLookup["Tee"];
        const mockupImg = currentGroup?.mockupImage || (typeof mockupConfig === "object" ? mockupConfig?.mockupImage : mockupConfig);

        if (mockupImg) {
          setProduct(prev => {
            if (!prev) return null;
            const existingImages = prev.images || [];
            const filtered = existingImages.filter(img => img !== mockupImg);
            const actualImg = rawProduct.image || rawProduct.images?.edges?.[0]?.node?.url || "";
            if (filtered.length === 0 && actualImg) {
              filtered.push(actualImg);
            }
            return {
              ...prev,
              images: [mockupImg, ...filtered]
            };
          });
          setSelectedImage(prev => (hasUserClickedMockup.current && prev === 0 ? 0 : 1));
        }

        const currentVarIdx = variations.findIndex(v => v.id === rawProduct.id);
        if (currentVarIdx >= 0) {
          setLightboxVariantIndex(currentVarIdx);
        }

        const listRes = await api.products.list(24);
        const listMapped = listRes?.products?.edges?.map((edge: any) => {
          const node = edge.node;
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
          };
        }) || [];
        
        const groupedList = groupProducts(listMapped, mockupLookup).filter((p: any) => p.id !== rawProduct.id && p.name.toLowerCase() !== baseName.toLowerCase());
        setRelatedProducts(groupedList.slice(0, 4));
      } catch (err) {
        console.error("Failed to fetch variations or related products:", err);
        try {
          const listRes = await api.products.list(6);
          const listMapped = listRes?.products?.edges?.map((edge: any) => {
            const node = edge.node;
            return {
              id: node.id,
              name: node.title,
              handle: node.handle,
              price: node.price || parseFloat(node.variants?.edges?.[0]?.node?.price?.amount || "0"),
              image: node.images?.edges?.[0]?.node?.url || "",
              category: node.productType || node.category || "Tops",
              productType: node.productType || node.category || "Tops",
            };
          }).filter((p: any) => p.id !== rawProduct.id) || [];
          setRelatedProducts(listMapped.slice(0, 4));
        } catch (innerErr) {
          console.error("Fallback related products failed:", innerErr);
        }
      }
    };

    initOrFetchProduct();
  }, [id, queryHandle, initialProduct]);

  useEffect(() => {
    const checkWishlist = async () => {
      if (!product?.id) return;

      // Auto-fulfill pending wishlist addition if user returned after logging in
      if (isAuthenticated) {
        try {
          const pendingId =
            sessionStorage.getItem("pending_wishlist_product_id") ||
            localStorage.getItem("pending_wishlist_product_id");
          if (pendingId && (pendingId === product.id || pendingId === product.handle)) {
            sessionStorage.removeItem("pending_wishlist_product_id");
            localStorage.removeItem("pending_wishlist_product_id");
            await api.wishlist.add(product.id);
            setWishlisted(true);
            window.dispatchEvent(new CustomEvent("wishlist-updated"));
            return;
          }
        } catch (e) {
          sessionStorage.removeItem("pending_wishlist_product_id");
          localStorage.removeItem("pending_wishlist_product_id");
        }
      }

      try {
        const res = await api.wishlist.list();
        const isInWishlist = res?.wishlist?.some((item: any) => item.id === product.id);
        setWishlisted(!!isInWishlist);
      } catch (err) {
        console.error("Failed to check wishlist status:", err);
      }
    };
    checkWishlist();
  }, [product?.id, product?.handle, isAuthenticated]);

  const handleColorSelect = (v: any, idx: number) => {
    setHoveredColorImage(null);
    setHoveredSwatchId(null);
    setLightboxVariantIndex(idx);
    hasUserClickedMockup.current = false;

    const isCurrentlySelected = isVariantActive(v);

    if (isCurrentlySelected) {
      // User clicked the currently selected color:
      // Switch back to the product photo for this color
      setSelectedImage(product && product.images && product.images.length > 1 ? 1 : 0);
      return;
    }

    // User clicked a different color variant
    const matchingNode = allProductsList.find((p: any) => 
      (v.id && p.id && (p.id === v.id || String(p.id).replace(/\D/g, "") === String(v.id).replace(/\D/g, ""))) || 
      (v.handle && p.handle && p.handle.toLowerCase() === v.handle.toLowerCase())
    ) || initialAllEdges?.map((e: any) => e.node || e).find((p: any) => 
      (v.id && p.id && (p.id === v.id || String(p.id).replace(/\D/g, "") === String(v.id).replace(/\D/g, ""))) || 
      (v.handle && p.handle && p.handle.toLowerCase() === v.handle.toLowerCase())
    );

    if (matchingNode) {
      const mapped = mapRawProduct(matchingNode);
      const mockupImg = getInitialMockup(matchingNode, mockupLookupState);

      const colorImg = v.image || matchingNode.images?.edges?.[0]?.node?.url || matchingNode.image || "";
      const rawImages = matchingNode.images?.edges?.map((edge: any) => edge.node.url) || (matchingNode.image ? [matchingNode.image] : []);
      const filtered = rawImages.filter((img: string) => img !== mockupImg);
      if (colorImg && !filtered.includes(colorImg)) {
        filtered.unshift(colorImg);
      }

      mapped.images = mockupImg ? [mockupImg, ...filtered] : (filtered.length > 0 ? filtered : [colorImg].filter(Boolean));
      if (mapped.images.length === 1 && colorImg && mockupImg) {
        mapped.images.push(colorImg);
      }

      setProduct(prev => ({
        ...mapped,
        name: prev?.name || mapped.name,
      }));
      setVariants(matchingNode.variants?.edges?.map((edge: any) => edge.node) || []);
      setSelectedImage(mockupImg && mapped.images.length > 1 ? 1 : 0); // Show color product photo instead of mock image
      setSelectedColor(v.colorName || "");

      if (v.handle) {
        window.history.replaceState(null, "", `/products/${v.handle}`);
      }
    } else {
      const mockupImg = getInitialMockup({ category: product?.category, productType: product?.category }, mockupLookupState);
      const colorImg = v.image || "";
      const tempImages = mockupImg ? [mockupImg, colorImg].filter(Boolean) : [colorImg].filter(Boolean);
      setProduct(prev => prev ? {
        ...prev,
        id: v.id,
        handle: v.handle || prev.handle,
        images: tempImages,
      } : prev);
      setSelectedImage(mockupImg && tempImages.length > 1 ? 1 : 0);
      setSelectedColor(v.colorName || "");

      if (v.handle) {
        window.history.replaceState(null, "", `/products/${v.handle}`);
        api.products.getByHandle(v.handle).then((res: any) => {
          const raw = res?.product || res?.productByHandle;
          if (raw) {
            setAllProductsList(prev => [...prev, raw]);
            const mapped = mapRawProduct(raw);
            const mImg = getInitialMockup(raw, mockupLookupState);
            const rawImages = raw.images?.edges?.map((edge: any) => edge.node.url) || (raw.image ? [raw.image] : []);
            const filtered = rawImages.filter((img: string) => img !== mImg);
            if (colorImg && !filtered.includes(colorImg)) {
              filtered.unshift(colorImg);
            }
            mapped.images = mImg ? [mImg, ...filtered] : (filtered.length > 0 ? filtered : [colorImg].filter(Boolean));
            setProduct(prev => ({ ...mapped, name: prev?.name || mapped.name }));
            setVariants(raw.variants?.edges?.map((edge: any) => edge.node) || []);
            setSelectedImage(mImg && mapped.images.length > 1 ? 1 : 0);
          }
        }).catch(() => {});
      }
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      const pathname = window.location.pathname;
      const match = pathname.match(/\/products\/([^/?#]+)/);
      if (match && match[1]) {
        const handleFromUrl = match[1];
        const vIdx = uniqueColorVariations.findIndex(v => v.handle === handleFromUrl);
        if (vIdx >= 0) {
          const v = uniqueColorVariations[vIdx];
          handleColorSelect(v, vIdx);
        }
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [uniqueColorVariations, allProductsList]);

  const handleCloseLightbox = () => {
    setIsLightboxOpen(false);
  };

  const handlePrevLightbox = () => {
    if (lightboxImages.length > 1) {
      setLightboxVariantIndex((prev) => (prev - 1 + lightboxImages.length) % lightboxImages.length);
    }
  };

  const handleNextLightbox = () => {
    if (lightboxImages.length > 1) {
      setLightboxVariantIndex((prev) => (prev + 1) % lightboxImages.length);
    }
  };

  useEffect(() => {
    if (!isLightboxOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleCloseLightbox();
      } else if (e.key === "ArrowLeft") {
        handlePrevLightbox();
      } else if (e.key === "ArrowRight") {
        handleNextLightbox();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isLightboxOpen, lightboxImages.length]);

  const handleLoginRedirect = () => {
    if (!product) return;
    const currentUrl = typeof window !== "undefined"
      ? (window.location.pathname + window.location.search)
      : (product.handle ? `/products/${product.handle}` : `/shop/product-details?id=${product.id}`);

    if (typeof window !== "undefined") {
      sessionStorage.setItem("nomadica_product_redirect", currentUrl);
      if (loginPromptType === "wishlist") {
        sessionStorage.setItem("pending_wishlist_product_id", product.id);
        localStorage.setItem("pending_wishlist_product_id", product.id);
      } else {
        sessionStorage.setItem(
          "pending_add_to_cart",
          JSON.stringify({
            productId: product.id,
            handle: product.handle,
            size: selectedSize,
            timestamp: Date.now()
          })
        );
      }
    }
    router.push(`/account/login?redirect=${encodeURIComponent(currentUrl)}`);
  };

  const handleWishlistToggle = async () => {
    if (!product) return;
    const isAuthed = isAuthenticated || (typeof window !== "undefined" && getStoredAuth().isAuthenticated);
    if (!isAuthed) {
      setLoginPromptType("wishlist");
      return;
    }
    try {
      if (wishlisted) {
        await api.wishlist.remove(product.id);
        setWishlisted(false);
        window.dispatchEvent(new CustomEvent("wishlist-updated"));
      } else {
        await api.wishlist.add(product.id);
        setWishlisted(true);
        window.dispatchEvent(new CustomEvent("wishlist-updated"));
      }
    } catch (err) {
      console.error("Failed to toggle wishlist:", err);
    }
  };

  const handleAddToBag = async () => {
    if (!product) return;
    const isAuthed = isAuthenticated || (typeof window !== "undefined" && getStoredAuth().isAuthenticated);
    if (!isAuthed) {
      setLoginPromptType("cart");
      return;
    }
    setCartAdding(true);
    
    const baseSize = selectedSize.split(" - ")[0] || selectedSize;
    const selectedVariant = variants.find(v => v.title.toLowerCase().includes(baseSize.toLowerCase())) || variants[0];
    const variantId = selectedVariant?.id || (product.id && product.id.startsWith("gid://shopify/")
      ? product.id.replace("/Product/", "/ProductVariant/")
      : `gid://shopify/ProductVariant/${product.id}`);

    const cartItemImage = activeVariant?.image || (hasMockup && product.images.length > 1 ? product.images[1] : product.images[0]) || "";
    
    try {
      let cartId = localStorage.getItem("nomadica_cart_id");
      let updatedCart;
      
      if (!cartId) {
        const res = await api.cart.create([{
          merchandiseId: variantId,
          quantity: quantity,
          title: selectedSize,
          price: product.price,
          productTitle: product.name,
          image: cartItemImage
        }]);
        const newCart = res?.cartCreate?.cart || res?.cart;
        if (newCart?.id) {
          cartId = newCart.id;
          localStorage.setItem("nomadica_cart_id", newCart.id);
          updatedCart = newCart;
        }
      } else {
        const res = await api.cart.update(cartId, {
          lines: [{
            merchandiseId: variantId,
            quantity: quantity,
            title: selectedSize,
            price: product.price,
            productTitle: product.name,
            image: cartItemImage
          }]
        });
        updatedCart = res?.cartLinesUpdate?.cart || res?.cart;
      }
      
      window.dispatchEvent(new CustomEvent("cart-updated", { detail: { openDrawer: true } }));
    } catch (err) {
      console.error("Failed to add to bag:", err);
    } finally {
      setCartAdding(false);
    }
  };

  // Auto-resume Add to Bag if user returned after logging in from this product page
  useEffect(() => {
    if (isAuthenticated && product && !loading) {
      try {
        const raw = sessionStorage.getItem("pending_add_to_cart");
        if (raw) {
          const pending = JSON.parse(raw);
          if (
            (pending.productId && pending.productId === product.id) ||
            (pending.handle && pending.handle === product.handle)
          ) {
            sessionStorage.removeItem("pending_add_to_cart");
            handleAddToBag();
          }
        }
      } catch (e) {
        sessionStorage.removeItem("pending_add_to_cart");
      }
    }
  }, [isAuthenticated, product?.id, loading]);

  const handleMockupClick = () => {
    hasUserClickedMockup.current = true;
    setSelectedImage(0);
    setHoveredColorImage(null);
    setHoveredSwatchId(null);
  };

  const handleOpenLightbox = () => {
    const imgIdx = lightboxImages.findIndex(img => img === activeDisplayImage);
    setLightboxVariantIndex(imgIdx >= 0 ? imgIdx : 0);
    setIsLightboxOpen(true);
  };

  const handleBuyNow = async () => {
    const isAuthed = isAuthenticated || (typeof window !== "undefined" && getStoredAuth().isAuthenticated);
    if (!isAuthed) {
      setLoginPromptType("cart");
      return;
    }
    await handleAddToBag();
    const activeCartId = typeof window !== "undefined" ? localStorage.getItem("nomadica_cart_id") : null;
    if (activeCartId) {
      router.push(`/checkout?cartId=${activeCartId}`);
    } else {
      router.push("/checkout");
    }
  };

  if (loading) {
    return <PageLoader />;
  }

  if (!product) {
    return (
      <div style={{ paddingTop: "100px", paddingBottom: "100px", textAlign: "center", backgroundColor: "#FFFFFF", minHeight: "100vh", fontFamily: "Montserrat" }}>
        <h1 style={{ fontFamily: "Playfair Display" }}>Product Not Found</h1>
        <p style={{ margin: "1rem 0" }}>The product you are looking for could not be found.</p>
        <Link href="/shop" style={{ color: "#1E1E1E", textDecoration: "underline", fontWeight: 500 }}>Back to Shop</Link>
      </div>
    );
  }

  const { originalPrice: markupPrice, discount: markupDiscount } = getMarkupPrice(product.id, product.price);

  return (
    <div style={{ paddingTop: "0px", backgroundColor: "#FBF9F7", minHeight: "100vh", paddingBottom: "2rem" }}>
      {/* Main content grid */}
      <div
        className="product-detail-grid"
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          padding: "2.5rem 2rem",
        }}
      >
        {/* Left Side: Sticky Gallery Container */}
        <ProductGallery
          product={product}
          hasMockup={hasMockup}
          isViewingMockup={isViewingMockup}
          hoveredColorImage={hoveredColorImage}
          hoveredSwatchId={hoveredSwatchId}
          uniqueColorVariations={uniqueColorVariations}
          activeDisplayImage={activeDisplayImage}
          wishlisted={wishlisted}
          isVariantActive={isVariantActive}
          handleColorSelect={handleColorSelect}
          setHoveredColorImage={setHoveredColorImage}
          setHoveredSwatchId={setHoveredSwatchId}
          onMockupClick={handleMockupClick}
          onOpenLightbox={handleOpenLightbox}
          handleWishlistToggle={handleWishlistToggle}
        />

        {/* Right Side: Details Content */}
        <div style={{ paddingTop: "0.25rem" }}>
          <ProductInfoHeader product={product} markupPrice={markupPrice} markupDiscount={markupDiscount} />

          <SizeColorSelector
            product={product}
            selectedSize={selectedSize}
            setSelectedSize={setSelectedSize}
            uniqueColorVariations={uniqueColorVariations}
            activeVariant={activeVariant}
            hoveredSwatchId={hoveredSwatchId}
            isVariantActive={isVariantActive}
            handleColorSelect={handleColorSelect}
            setHoveredColorImage={setHoveredColorImage}
            setHoveredSwatchId={setHoveredSwatchId}
          />

          <PurchaseActions
            quantity={quantity}
            setQuantity={setQuantity}
            cartAdding={cartAdding}
            handleAddToBag={handleAddToBag}
            handleBuyNow={handleBuyNow}
          />

          {/* Features Image Section (instead of the trust badges section) */}
          <div
            style={{
              marginBottom: "2.5rem",
              width: "100%",
              overflow: "hidden",
              borderRadius: "6px",
              boxShadow: "0 2px 10px rgba(0, 0, 0, 0.04)",
            }}
          >
            <img
              src="/features.jpg"
              alt="Nomadica Features"
              style={{
                width: "100%",
                height: "auto",
                display: "block",
                borderRadius: "6px",
              }}
            />
          </div>

          {/* Accordion List */}
          <ProductAccordions />
        </div>
      </div>

      {/* Full-Screen Lightbox Modal */}
      {isLightboxOpen && (
        <ProductLightbox
          lightboxImages={lightboxImages}
          lightboxVariantIndex={lightboxVariantIndex}
          activeDisplayImage={activeDisplayImage}
          productName={product.name}
          handleCloseLightbox={handleCloseLightbox}
          handlePrevLightbox={handlePrevLightbox}
          handleNextLightbox={handleNextLightbox}
        />
      )}

      {/* Login Prompt Modal when trying to Add to Cart or Wishlist unauthenticated */}
      {loginPromptType !== null && (
        <LoginPromptModal
          loginPromptType={loginPromptType}
          setLoginPromptType={setLoginPromptType}
          productName={product.name}
          handleLoginRedirect={handleLoginRedirect}
        />
      )}

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <ProductCarouselSection
          title="You May Also Like"
          products={relatedProducts}
          loading={false}
          backgroundColor="#F5F3F0"
        />
      )}
    </div>
  );
}

export default function ProductDetailClient(props: ProductDetailClientProps) {
  return (
    <Suspense fallback={<PageLoader />}>
      <ProductDetailContent {...props} />
    </Suspense>
  );
}
