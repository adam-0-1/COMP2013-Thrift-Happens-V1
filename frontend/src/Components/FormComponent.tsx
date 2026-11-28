import { useEffect, useMemo, useState } from "react"
import type { ChangeEvent, SubmitEvent } from "react"
import type { ClothingFormData, ClothingProduct } from "../types"

// Interface to track values of form fields
interface FormState {
    name: string,
    image: string,
    fit: string,
    category: string,
    color: string,
    description: string,
    size: string,
    price: string,
    quantity: string
};

/** 
 * FormErrors keeps track of an error found in any of the form fields
 * 
 * It consists of an optional Record whose key type is a key 
 * from FormState and value type is string
 * 
**/
type FormErrors = Partial<Record<keyof FormState, string>>;

// Default form state and for resetting
const empty_form: FormState = {
    name: "", image: "", fit: "", category: "", color: "",
    description: "", size: "", price: "", quantity: ""
};

function toFormState(product: ClothingProduct): FormState {
    return ({
        name: product.name,
        image: product.image,
        fit: product.fit,
        category: product.category,
        color: product.color,
        description: product.description,
        size: product.size,
        price: String(product.price),
        quantity: String(product.quantity)
    });
}

/**
 * Validates all input field values and returns any errors
 * 
 */
function validate(form: FormState): FormErrors {
    const text_fields = ["name", "image", "color", "description"] as const;
    const drop_downs = ["fit", "category", "size"] as const;

    const errors: FormErrors = {};

    text_fields.forEach((field) => {
        if (!form[field].trim()) { errors[field] = "Required"; }
    });

    drop_downs.forEach((field) => {
        if (!form[field]) { errors[field] = "Please pick one"; }
    });

    const price = Number(form.price);
    if (price < 0 || !Number.isFinite(price) || form.price.trim() === "") {
        errors.price = "Enter a price (min: 0)";
    }

    const quantity = Number(form.quantity);
    if (quantity < 0 || !Number.isFinite(quantity) || form.quantity.trim() === "") {
        errors.price = "Enter a quantity (min: 0)";
    }

    return errors;
}

// Retrieves options associated with a drop down field
const unique = (values: string[]) => [...new Set(values.filter(Boolean))];

interface FormComponentProps {
    products: ClothingProduct[];
    editing_product: ClothingProduct | null;
    onSubmit: (data: ClothingFormData) => Promise<boolean>;
    onCancel: () => void;
};


export default function FormComponent({
    products,
    editing_product,
    onSubmit,
    onCancel,
}: FormComponentProps) {
    const [form, setForm] = useState<FormState>(empty_form);
    const [errors, setErrors] = useState<FormErrors>({});
    const [submitting, setSubmitting] = useState(false);

    // Updates 'fit' options if there's a change in products
    const fit_options = useMemo(
        () => unique(products.map((product) => product.fit)), [products]
    );

    // Updates 'category' options if there's a change in products
    const category_options = useMemo(
        () => unique(products.map((product) => product.category)), [products]
    );

    // Updates 'size' options if there's a change in products
    const size_options = useMemo(
        () => unique(products.map((product) => product.size)), [products]
    );

    // If there's a change to editing_product, it updates what is 
    // shown in the form
    useEffect(() => {
        setForm(editing_product ? toFormState(editing_product) : empty_form);
        setErrors({});
    }, [editing_product]);


    function handleChange(
        event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
    ) {
        const { name, value } = event.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const found_errors = validate(form);
        setErrors(found_errors);
        if (Object.keys(found_errors).length > 0) { return; }

        setSubmitting(true);
        const submission = await onSubmit({
            name: form.name.trim(),
            image: form.image.trim(),
            fit: form.fit,
            category: form.category,
            color: form.color.trim(),
            description: form.description.trim(),
            size: form.size,
            price: Number(form.price),
            quantity: Number(form.quantity),
        });
        setSubmitting(false);

        if (submission && !editing_product) { setForm(empty_form) };
    }

    /**
     * If the provided key is present within 'errors', an error message 
     * for that field that the key is associated to will be displayed.
     * 
     * If the key is not in errors, no error was found for that field 
     * and nothing is displayed.
     */
    const error = (key: keyof FormState) =>
        errors[key] ? <span className="FormError">{errors[key]}</span> : null;

    // Populate drop downs
    const select = (category_name: "fit" | "category" | "size", options: string[]) => (
        <select name={category_name} value={form[category_name]} onChange={handleChange}>
            <option value="">-- Select --</option>
            {options.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
            ))}
        </select>
    );


    return (
        <div className="CombinedForm">
            <h2>
                {editing_product ? `Editing: ${editing_product.name}` : "Create a new listing"}
            </h2>
            <form className="FormComponent" onSubmit={handleSubmit}>

                <div className="FormComponentForm">
                    <div className="FormComponentInputs">
                        <label>Name
                            <input name="name" value={form.name} onChange={handleChange} />
                            {error("name")}
                        </label>

                        <label>Image path
                            <input name="image" value={form.image} onChange={handleChange} />
                            {error("image")}
                        </label>

                        <label>Fit
                            {select("fit", fit_options)}
                            {error("fit")}
                        </label>

                        <label>Category
                            {select("category", category_options)}
                            {error("category")}
                        </label>

                        <label>Color
                            <input name="color" value={form.color} onChange={handleChange} />
                            {error("color")}
                        </label>

                        <label>Description
                            <input name="description" value={form.description} onChange={handleChange} />
                            {error("description")}
                        </label>

                        <label>Size
                            {select("size", size_options)}
                            {error("size")}
                        </label>

                        <label>Price ($)
                            <input
                                name="price" type="number" step="0.01"
                                min="0" value={form.price} onChange={handleChange}
                            />
                            {error("price")}
                        </label>

                        <label>Quantity
                            <input
                                name="quantity" type="number" step="1"
                                min="0" value={form.quantity} onChange={handleChange}
                            />
                            {error("quantity")}
                        </label>
                    </div>
                    <div className="FormComponentButtons">
                        <button type="submit" disabled={submitting}>
                            {submitting ?
                                "Saving..." : editing_product ?
                                    "Save Changes" : "Create new product"
                            }
                        </button>
                        {editing_product && (
                            <button type="button" onClick={onCancel}>
                                Cancel
                            </button>
                        )}
                    </div>
                </div>
            </form>
        </div>
    );
}