import { useQuery } from "@tanstack/react-query";
import ItemElement from "../elements/ItemElement";
import type { CartItemProps, ItemProps } from "../../types";
import "../../styles/ItemsList.css"
import Filters from "../elements/Filters";
import { useState } from "react";

interface ItemsListProps {
    itemType: string,
    onAddToCart: (item: CartItemProps) => void,
}

const ItemsList = ({ itemType, onAddToCart }: ItemsListProps) => {
    const [maxPrice, setMaxPrice] = useState(5000)
    const [activeBrand, setActiveBrand] = useState<string | null>(null)

    const { data } = useQuery({
        queryKey: ["items", itemType],
        queryFn: async () => {
            const response = await fetch(`/shop/items?type=${itemType}`, {
                credentials: "include",
            });
            return await response.json();
        }
    })

    const brands: string[] = [];

    let itemsList: ItemProps[] = data?.items || [];

    data?.items.map((item: ItemProps) => {
        if (!brands.includes(item.brand, 0)) {
            brands.push(item.brand)
        }
    })

    itemsList = itemsList.filter((item) =>
        (activeBrand === null || item.brand === activeBrand) &&
        Number(item.price) <= maxPrice
    )

    const filtersHandler = (maxPrice: number, brand: string | null) => {
        setMaxPrice(maxPrice);
        setActiveBrand(brand);
    }

    return <div className="container">
        <div className="items-container">
            {itemsList?.map((item: ItemProps) => {
                return <ItemElement title={item.name}
                    subTitle={item.subtitle}
                    imageLink={item.image}
                    brand={item.brand}
                    itemURL={item.url}
                    price={item.price}
                    itemID={item.name}
                    onAddToCart={() => {
                        onAddToCart({
                            itemName: item.name,
                            imageLink: item.image,
                            price: parseFloat(item.price),
                            quantity: 1,
                        })
                    }} />
            })}
        </div>
        <Filters brands={brands} onActiveFitler={filtersHandler} />
    </div>
}

export default ItemsList;