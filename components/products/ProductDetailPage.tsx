import Image from "next/image";
import Link from "next/link";

import type { Product } from "../../data/products";

import styles from "./ProductDetailPage.module.css";

type ProductDetailPageProps = {
  product: Product;
};

export default function ProductDetailPage({
  product,
}: ProductDetailPageProps) {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroContainer}>
          <div className={styles.heroContent}>
            <Link href="/produtos" className={styles.backLink}>
              <span aria-hidden="true">←</span>
              <span>VOLTAR PARA PRODUTOS</span>
            </Link>

            <div className={styles.category}>
              <span className={styles.categoryLine} />
              <span>{product.category}</span>
            </div>

            {product.launch && (
              <span className={styles.launchBadge}>LANÇAMENTO</span>
            )}

            <h1>{product.name}</h1>

            <p className={styles.heroDescription}>
              {product.description}
            </p>

            <div className={styles.heroActions}>
              <Link href="/#contato" className={styles.primaryButton}>
                <span>FALE COM A OPTICOM</span>
                <span aria-hidden="true">→</span>
              </Link>

              <a href="#sobre-produto" className={styles.secondaryButton}>
                CONHEÇA A SOLUÇÃO
              </a>
            </div>
          </div>

          <div className={styles.heroVisual}>
            <div className={styles.imageFrame}>
              <Image
                src={product.image}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 900px) 100vw, 50vw"
                className={styles.productImage}
              />
            </div>
          </div>
        </div>
      </section>

      <section
        id="sobre-produto"
        className={styles.aboutSection}
      >
        <div className={styles.aboutContainer}>
          <div className={styles.aboutHeading}>
            <span className={styles.eyebrow}>
              TECNOLOGIA HAYAMAX
            </span>

            <h2>
              Uma solução desenvolvida para uma experiência visual
              mais completa.
            </h2>
          </div>

          <div className={styles.aboutContent}>
            <p>{product.introduction}</p>
          </div>
        </div>
      </section>

      <section className={styles.highlightsSection}>
        <div className={styles.highlightsContainer}>
          <div className={styles.highlightsHeader}>
            <span className={styles.eyebrow}>
              PRINCIPAIS DIFERENCIAIS
            </span>

            <h2>
              Tecnologia pensada para diferentes necessidades visuais.
            </h2>
          </div>

          <div className={styles.highlightsGrid}>
            {product.highlights.map((highlight, index) => (
              <article
                key={highlight}
                className={styles.highlightCard}
              >
                <span className={styles.highlightNumber}>
                  {String(index + 1).padStart(2, "0")}
                </span>

                <p>{highlight}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.ctaSection}>
        <div className={styles.ctaContainer}>
          <div className={styles.ctaContent}>
            <span className={styles.ctaEyebrow}>
              ENCONTRE A SOLUÇÃO IDEAL
            </span>

            <h2>
              Tecnologia para ampliar as possibilidades da sua ótica.
            </h2>

            <p>
              Fale com a Opticom e conheça as soluções HayaMax
              disponíveis para o seu negócio.
            </p>
          </div>

          <Link href="/#contato" className={styles.ctaButton}>
            <span>FALE COM A OPTICOM</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}