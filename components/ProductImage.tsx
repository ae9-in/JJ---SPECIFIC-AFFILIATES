import { useState, useEffect } from "react";
import { getProductImage, getLocalImage } from "@/utils/productImage";
import { Package } from "lucide-react";

type Props = {
    product?: {
        image_path?: string;
        slug?: string;
        name?: string;
    };
    imagePath?: string; // Backwards compatibility
    alt: string;
    className?: string;
};

export default function ProductImage({ product, imagePath, alt, className }: Props) {
    // Construct a temporary product object if only imagePath is provided
    const effectiveProduct = product || { image_path: imagePath, slug: undefined };

    const [imgSrc, setImgSrc] = useState<string | null>(null);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        const url = getProductImage(effectiveProduct);
        setImgSrc(url);
        setHasError(false);
    }, [effectiveProduct.image_path, effectiveProduct.slug]);

    const handleError = () => {
        if (!hasError && effectiveProduct.slug) {
            // If primary source failed, try forced local fallback
            const localUrl = getLocalImage(effectiveProduct.slug);
            if (localUrl && localUrl !== imgSrc) {
                setImgSrc(localUrl);
                setHasError(true); // Prevent infinite loops
                return;
            }
        }
        // If already tried local or no slug, validation failed completely
        setImgSrc(null);
    };

    if (!imgSrc) {
        return (
            <div className={`flex items-center justify-center bg-[#1A0303]/5 ${className}`}>
                <Package className="opacity-20 text-[#C5A059]" />
            </div>
        );
    }

    return (
        <img
            src={imgSrc}
            alt={alt}
            className={`w-full h-full object-contain ${className ?? ""}`}
            loading="lazy"
            onError={handleError}
        />
    );
}
