import { copy, type PageCopy } from "@/components/admin/page-editor/fields";
import { Container } from "@/components/layout/container";
import { PlaceholderImageView } from "@/components/ui/placeholder-image-view";
import { SectionHeading } from "@/components/ui/section-heading";

const photos = [
  "/photos/chilean-sea-bass.jpg",
  "/photos/chicken-tabaka.jpg",
  "/photos/salmon-tartare.jpg",
];

export function SignatureDishes({ t: dictionary, locale, editable }: PageCopy) {
  const t = dictionary.home.signature;
  const [featured, ...others] = t.dishes.map((dish, index) => ({ ...dish, index, src: photos[index] }));
  return (
    <section>
      <Container className="py-20 md:py-24">
        <SectionHeading
          eyebrow={copy(editable, "home.signature.eyebrow", t.eyebrow)}
          intro={copy(editable, "home.signature.intro", t.intro)}
        >
          {copy(editable, "home.signature.title", t.title)}
        </SectionHeading>

        <ul className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-12 md:gap-y-12">
          <li className="md:col-span-7 md:row-span-2">
            <PlaceholderImageView
              label={featured.photo}
              aspect="aspect-4/5"
              src={featured.src}
              priority
              locale={locale}
            />
            <h3 className="mt-6 font-serif text-3xl tracking-tight text-ivory">
              {copy(editable, "home.signature.dishes.0.name", featured.name)}
            </h3>
            <p className="mt-3 max-w-md leading-7 text-ivory-muted">
              {copy(editable, "home.signature.dishes.0.note", featured.note)}
            </p>
          </li>
          {others.map((dish, index) => (
            <li
              key={dish.index}
              // The last card drops to the bottom so its caption lines up with the featured one.
              className={`md:col-span-5 ${index === others.length - 1 ? "md:self-end" : ""}`}
            >
              <PlaceholderImageView
                label={dish.photo}
                aspect="aspect-4/3"
                src={dish.src}
                locale={locale}
              />
              <h3 className="mt-5 font-serif text-2xl tracking-tight text-ivory">
                {copy(editable, `home.signature.dishes.${dish.index}.name`, dish.name)}
              </h3>
              <p className="mt-2 leading-7 text-ivory-muted">{copy(editable, `home.signature.dishes.${dish.index}.note`, dish.note)}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
