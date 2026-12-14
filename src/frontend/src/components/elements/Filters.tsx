import { useState } from "react"
import "../../styles/Filters.css"

interface FiltersProps {
    brands: string[],
    onActiveFitler: (maxPrice: number, brand: string | null) => void;
}

const Filters = ({ brands, onActiveFitler }: FiltersProps) => {
    const [maxPrice, setMaxPrice] = useState(5000)
    const [activeBrand, setActiveBrand] = useState<string | null>(null)

    const changeValueHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
        setMaxPrice(Number(e.target.value))
        onActiveFitler(maxPrice, activeBrand ? activeBrand : "");
    }

    return <section className="filters">
        <div className="filters-layout">
            <h3 className="label">Price</h3>
            <div className="price-row">
                <input
                    type="range"
                    min={0}
                    max={5000}
                    step={10}
                    value={maxPrice}
                    onChange={changeValueHandler}
                    style={{ "--fill": `${(maxPrice / 5000) * 100}%` } as React.CSSProperties}
                />
                <p className="price-value">{maxPrice}</p>
            </div>
        </div>

        <div className="filters-layout">
            <h3 className="label">Brand</h3>
            <div className="brand-list">
                {brands?.map((brand) => (
                    <button
                        key={brand}
                        type="button"
                        className={"brand-chip" + (activeBrand === brand ? " active" : "")}
                        onClick={() => {
                            onActiveFitler(maxPrice, activeBrand == brand ? null : brand);
                            setActiveBrand(activeBrand == brand ? null : brand);
                        }}
                    >
                        {brand}
                    </button>
                ))}
            </div>
        </div>
    </section>
}

export default Filters;