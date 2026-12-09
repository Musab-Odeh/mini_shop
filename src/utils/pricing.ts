export interface PricingDetails {
    hasDiscount: boolean;
    discountBadge: string | null;
    finalPrice: number;
    originalPrice: number;
    savingsPerUnit: number;
}

export function getPricingDetails(
    price: number,
    discountedPercentage: number
): PricingDetails {
    const roundedPrecent = Math.round(discountedPercentage);
    const hasDiscount = roundedPrecent > 0;

    if (!hasDiscount) {
        return {
            hasDiscount: false,
            discountBadge: null,
            finalPrice: price,
            originalPrice: price,
            savingsPerUnit: 0,
        };
    }
    const discounted = Number((price * (1 - discountedPercentage / 100)).toFixed(2));
    const savingsPerUnit = Number((price - discounted).toFixed(2));

    return {
        hasDiscount: true,
        discountBadge: `-${roundedPrecent}%`,
        finalPrice: discounted,
        originalPrice: price,
        savingsPerUnit,
    };

}

export function formatCurrency(amount: number): string {
    return `$${amount.toFixed(2)}`;
}