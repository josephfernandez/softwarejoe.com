---
title: "What Is Data Mapping? Free Excel Template"
description: "Fix a packing list that ships two mugs instead of 24. Try the field mapping example, then download a free Excel template with a blank map and three test orders."
focusKeyword: "data mapping"
publishDate: 2026-12-14
relatedHub: "/api-integration-services/"
relatedHubLabel: "See how I connect two apps"
---

## A data mapping example, field by field

Order 0071 is the one that worries me. Both addresses are the same and every case holds one mug. **Every combination of rules passes that order.** If it were the only order I tested, I could ship the wrong quantity to the wrong address tomorrow.

Here’s the corrected map for this fictional store. Each row describes one field on a warehouse pick list. In this example each order has just one product.

| Store → Warehouse | Mapping rule |
| --- | --- |
| Order ID → Reference | Keep the text exactly as received, including the zeros in 0072. |
| Shipping ZIP → Delivery ZIP | Copy 02108 as text. Hold the order if the ZIP is missing. |
| Cases and pack size → Units to pick | Multiply 2 by 12 to get 24. Hold the order if the pack size is missing. |
| Billing ZIP → None | Leave it in the store. The warehouse only needs the delivery address. |

A **source** is where the value starts. A **target** is where it goes. The rule that turns two cases into 24 units is a **transformation**. The last row is a deliberate decision to leave something out.

## How to use the Excel data mapping template

[Download the data mapping workbook (.xlsx)](/data-mapping-template.xlsx) and open **Order test**. Pick a ZIP rule and a quantity rule in the two yellow cells. The sheet compares your results with the warehouse’s instructions for all three orders. You can reproduce the [packing list exercise](#order-map) offline.

Use **Blank map** for your own project. Here’s how I’d fill it out with the people who use the two apps.

1. **Start at the destination.** Ask the person packing the order to write the exact value they need to see. For order 0072 that’s 24 individual mugs.
2. **Find the source.** Ask the store manager where the pack size lives. If the store sells both singles and cases, the product name alone won’t tell you.
3. **Write the rule and its exception.** For order 0073 the pack size is blank. Treating it as one would put four mugs on the list. Ask the store to confirm the pack size before releasing the order.
4. **Choose a reviewer.** Put a person or team next to each decision. Have them compare the actual result with the expected value on the **Checks** sheet.

If the store can change a product from 12 mugs per case to six, I’d add a fourth test. Reprint an old order after the change. Does it still say 24 mugs? To preserve that result, record the pack size on the order when the sale happens.

Once the column names agree, [compare two Excel files by ID](/merge-excel-files/). Check that 0072 still has its leading zeros and review any changes before combining the rows.

## What changes when you map data for an API?

The map explains what the values mean. The API gives the apps a way to exchange them. For a file import, you might match the column named “Shipping ZIP” to “Delivery ZIP.” For an API, you might read that same value from a nested object.

Here’s an example message for order 0072. These field names are fictional.

```json
{
  "order_id": "0072",
  "billing": { "zip": "93001" },
  "shipping": { "zip": "02108" },
  "cases": 2,
  "pack_size": 12
}
```

Reading `shipping.zip` and multiplying `cases` by `pack_size` gives the warehouse this record.

```json
{
  "reference": "0072",
  "delivery_zip": "02108",
  "units_to_pick": 24
}
```

If one order can contain three products, I’d change the map before writing the integration. The warehouse needs three lines, each with its own product, quantity and line identifier. Using the order number alone to match a correction could change the wrong line.

## Who can change a mapped value?

Suppose the store updates the shipping address after the warehouse prints a label. Copying the new ZIP into the warehouse app won’t change the label on the box. My rule would send the shipment to a person who can stop the package and replace the label.

That decision affects the [cost of an integration](/blog/how-much-does-custom-software-cost/#integration-cost). When I compare two proposals, I look for the point where automatic updates stop and the name of the person who gets the exception.
