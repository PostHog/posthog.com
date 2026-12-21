# OpinionPages

The "The opinion pages" section of the product redesign template (`ProductRedesign`). It shows illustrated newspapers in a tossed row. Each newspaper has a headline that states one of the product's opinions.

The newspapers are decoration. They do not link anywhere.

## Add opinions to a product

Add `opinions` to the product data (`src/hooks/productData/<product>.tsx`). Each opinion is a headline:

```tsx
opinions: [
    'Insights should help your agents ship',
    "Product data alone isn't enough",
],
```

Each headline goes on the paper in the same position in `PAPERS`, in the order below. There are six papers, so the section shows six headlines at most. If the product has no `opinions`, the section does not render.

## Papers

Each paper is an image with no headline, hosted on Cloudinary and shown with `CloudinaryImage`. The headline is real text, placed on the image in the paper's headline box. The image's alt text is the headline, and the text on top is hidden from screen readers, so a reader hears it once. Its size fits the box: a short headline is large and a long headline is small. The size is in container query units (`cqw`), so it scales with the paper. The headline stays invisible until it has a size.

| Position | Masthead            | Headline                                         |
| -------- | ------------------- | ------------------------------------------------ |
| 1        | Unbiased opinions   | White, centered, and underlined, in the blue box |
| 2        | The big news sheet  | Centered and underlined                          |
| 3        | Loud shouty news    | Capitals on ruled lines, around the blue box     |
| 4        | Facts               | Left aligned                                     |
| 5        | One big white paper | Left aligned                                     |
| 6        | Biased opinions     | Left aligned, in the yellow box                  |

To add a paper, upload its image to Cloudinary and add an entry to `PAPERS` in `index.tsx`. The entry has the image's Cloudinary URL, the headline box in percent of the image, and the classes for the headline's alignment, color, and line height. Set `ruled: true` to rule a line under each line of the headline.

## Slider

The newspapers lie as if tossed on a table. When the section is 768px wide or more, all six papers sit in one row across the full width of the section, and each paper overlaps the one before it by 2% of the row. In a narrower window, they show in a grid of three columns with a 1rem gap. Each paper has a small tilt, and the direction alternates. On hover, a paper comes to the front, lifts, and straightens. The cursor stays the default arrow over the papers, because the headline text is decoration, not text to select.
