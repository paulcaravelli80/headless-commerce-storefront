import type { ProductOption } from "../lib/bigcommerce/types";
import type { Selection } from "../lib/variants";

interface Props {
  options: ProductOption[];
  selection: Selection;
  isAvailable: (optionId: number, valueId: number) => boolean;
  onChoose: (optionId: number, valueId: number) => void;
}

export function VariantPicker({ options, selection, isAvailable, onChoose }: Props) {
  return (
    <>
      {options.map((option) => (
        <fieldset key={option.entityId}>
          <legend>{option.displayName}</legend>
          {option.values.map((value) => (
            <label key={value.entityId}>
              <input
                type="radio"
                name={`option-${option.entityId}`}
                checked={selection[option.entityId] === value.entityId}
                disabled={!isAvailable(option.entityId, value.entityId)}
                onChange={() => onChoose(option.entityId, value.entityId)}
              />
              {value.label}
            </label>
          ))}
        </fieldset>
      ))}
    </>
  );
}
