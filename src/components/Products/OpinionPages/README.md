# OpinionPages

The "The opinion pages" section of the product redesign template (`ProductRedesign`). It shows illustrated newspapers in a slider, the same carousel as the How it works section. Each newspaper has a headline that states one of the product's opinions.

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

The newspapers sit in the shared `Carousel`: arrows, a peek of the next paper, no dots, and no looping. The gap is 1.5rem. Each paper is 19.25% of the carousel wide, the column width of the old four-across row.
