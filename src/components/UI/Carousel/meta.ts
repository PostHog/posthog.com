import type { ComponentMeta } from '../meta'

export const meta: ComponentMeta = {
    summary: 'Slides that scroll and snap, with arrows and dots.',
    example: `
<Carousel label="Customer stories" slidesPerView={3} arrows autoplay={5000}>
    {stories.map((story) => <StoryCard key={story.id} {...story} />)}
</Carousel>
`,
    notes: ['The carousel loops. `index` scrolls to a slide, but the user can still scroll away from it.'],
}
