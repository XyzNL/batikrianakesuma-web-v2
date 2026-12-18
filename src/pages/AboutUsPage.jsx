import { Link } from "react-router-dom";
import { ArrowRight, MapPin, MessageCircle, Phone } from "lucide-react";
import { STORE_INFO, buildWhatsAppUrl } from "../data/products";

const LOGO_IMG = `${import.meta.env.BASE_URL}images/logo-riana-kesuma.jpeg`;
const FOUNDER_IMG = `${import.meta.env.BASE_URL}images/founder.jpg`;

export default function AboutUsPage() {
  const bintaro = STORE_INFO.showrooms[0];
  const solo = STORE_INFO.showrooms[1];

  return (
    <div className="bg-[#FAF7F2] text-[#2C1A12]">
      <section className="bg-[#2C1A12] text-[#FAF7F2]">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-14 sm:py-20">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#B68D40] font-medium">
            Batik Riana Kesuma / Sejak 1997
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[56px] text-[#FAF7F2] mt-2 font-normal">
            About Us
          </h1>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-[0.85fr_1fr_1fr] gap-10 lg:gap-12 items-start">
            <div className="space-y-4">
              <div className="w-full max-w-[260px] bg-[#24140D] border border-[#B68D40]/30 p-5 rounded-[2px]">
                <img
                  src={LOGO_IMG}
                  alt="Logo Batik Riana Kesuma"
                  className="w-full h-auto object-contain rounded-[2px]"
                />
              </div>
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#B68D40] font-medium">
                Comfort • Elegant • Classic
              </p>
            </div>

            <div className="space-y-4 text-sm text-[#FAF7F2]/85 leading-[1.85]">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#B68D40] font-medium">
                Bahasa Indonesia
              </p>
              <p>
                Batik Riana Kesuma adalah merek fashion yang didirikan pada
                tahun 1997 di Solo oleh Riana Kusuma Astuti. Selama lebih dari
                dua dekade, kami berkomitmen untuk melestarikan keindahan dan
                nilai sejarah batik Indonesia.
              </p>
              <p>
                Inspirasi kami berasal dari tradisi Jawa yang kaya dan dinamis,
                serta ketenangan elemen-elemen penuh makna yang kami rangkai
                secara detail ke dalam setiap pola batik. Kombinasi antara
                warisan budaya dan desain kontemporer menciptakan gaya
                sehari-hari yang serbaguna, cocok untuk berbagai kesempatan.
              </p>
              <p>
                Awalnya, Batik Riana Kesuma hanya menjual kain batik. Pada tahun
                2006, kami berkembang dengan menghadirkan produk{" "}
                <em>ready to wear</em>. Saat ini, kami menawarkan beragam
                produk, termasuk: Batik Apparel, Men&apos;s Wear, Batik Custom
                Order, Batik Fabric, Kebaya, dan Uniform Custom Order.
              </p>
            </div>

            <div className="space-y-4 text-sm text-[#FAF7F2]/80 leading-[1.85]">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#B68D40] font-medium">
                English
              </p>
              <p>
                Batik Riana Kesuma is a fashion brand founded in 1997 in Solo by
                Riana Kusuma Astuti. For decades, it has been dedicated to
                preserving the beauty and rich heritage of Indonesian batik.
              </p>
              <p>
                Our inspiration is drawn from the dynamic and diverse traditions
                of Javanese culture, infused with its soulful and serene
                elements—beautifully woven into our intricate batik patterns.
                This fusion of cultural heritage and contemporary design results
                in versatile everyday styles that effortlessly adapt to any
                occasion.
              </p>
              <p>
                Batik Riana Kesuma began by selling batik fabrics and, in 2006,
                expanded into ready-to-wear products. Today, our offerings
                include Batik Apparel, Men&apos;s Wear, Custom Batik Orders,
                Batik Fabric, Kebaya, and Custom Uniform Orders.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 border-b border-[#E3D7C7]">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#7D581B] font-medium">
            Arah Kami
          </p>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
            <div className="pt-6 border-t border-[#E3D7C7]">
              <h2 className="font-editorial text-3xl text-[#2C1A12] font-normal">
                Visi
              </h2>
              <p className="mt-4 text-sm sm:text-[15px] text-[#5E483C] leading-[1.85]">
                Menjadi brand warisan budaya dan keunggulan fashion Indonesia.
                Menjadi penjaga utama tradisi Batik Indonesia dan mendefinisikan
                kembali tempatnya dalam mode modern dan global.
              </p>
            </div>

            <div className="pt-6 border-t border-[#E3D7C7]">
              <h2 className="font-editorial text-3xl text-[#2C1A12] font-normal">
                Misi
              </h2>
              <p className="mt-4 text-sm sm:text-[15px] text-[#5E483C] leading-[1.85]">
                Membawa esensi kekayaan warisan Indonesia di setiap busananya,
                menghubungkan tradisi dengan gaya hidup kontemporer dan
                memungkinkan Anda untuk mengenakan tidak hanya pakaian, namun
                juga karya seni yang menceritakan wastra.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F2EAE0] border-b border-[#E3D7C7] py-16 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5">
            <div className="aspect-[3/4] max-w-md mx-auto lg:mx-0 bg-[#E3D7C7] overflow-hidden rounded-[2px]">
              <img
                src={FOUNDER_IMG}
                alt="Riana Kusuma Astuti — Founder Batik Riana Kesuma"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5 max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#7D581B] font-medium">
              About Founder
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl text-[#2C1A12] font-normal">
              Riana Kusuma Astuti
            </h2>
            <p className="text-sm sm:text-[15px] text-[#5E483C] leading-[1.85]">
              Riana Kusuma merupakan Founder Batik Riana Kesuma &amp; Batik Tjah
              Ayoe, besar dari keluarga pengrajin batik yang berasal dari Kota
              Solo. Seseorang yang lebih senang dengan sebutan Penggiat Batik
              yang ulung dalam menggeluti usaha batik daripada disebut sebagai
              pengusaha batik.
            </p>
            <p className="text-sm sm:text-[15px] text-[#5E483C] leading-[1.85]">
              Dari kecil telah mengembangkan usaha batik dengan membantu orang
              tua memasarkan batik ke Pasar Klewer dan mulai berwirausaha
              menjual batik saat menempuh kuliah di Fakultas Ekonomi Universitas
              Sebelas Maret Solo.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#7D581B] font-medium">
            Kunjungi Rumah Batik
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl text-[#2C1A12] mt-2 font-normal">
            Showroom &amp; gerai resmi
          </h2>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 sm:p-7 bg-[#F2EAE0]/65 border border-[#E3D7C7] rounded-[2px] flex flex-col justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#7D581B] font-medium">
                  01 / Bintaro Jaya
                </p>
                <h3 className="font-editorial text-2xl text-[#2C1A12] mt-2 leading-snug font-normal">
                  {bintaro.name}
                </h3>
                <p className="text-sm text-[#5E483C] mt-3 leading-relaxed flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#7D581B] shrink-0 mt-0.5" />
                  <span>{bintaro.address}</span>
                </p>
                <p className="text-sm font-medium text-[#2C1A12] mt-3">
                  {bintaro.phoneDisplay}
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2.5">
                <a
                  href={buildWhatsAppUrl(
                    "Halo Showroom Bintaro Jaya Batik Riana Kesuma, saya ingin berkunjung atau berkonsultasi mengenai koleksi batik.",
                    0,
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[42px] px-3 bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] text-xs font-medium rounded-[2px] inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={bintaro.phoneHref}
                  className="min-h-[42px] px-3 bg-[#FAF7F2] border border-[#E3D7C7] hover:border-[#4A2511] text-[#2C1A12] text-xs font-medium rounded-[2px] inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#4A2511]" />
                  <span>Telepon</span>
                </a>
              </div>
            </div>

            <div className="p-6 sm:p-7 bg-[#F2EAE0]/65 border border-[#E3D7C7] rounded-[2px] flex flex-col justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#7D581B] font-medium">
                  02 / Solo
                </p>
                <h3 className="font-editorial text-2xl text-[#2C1A12] mt-2 leading-snug font-normal">
                  {solo.name}
                </h3>
                <p className="text-sm text-[#5E483C] mt-3 leading-relaxed flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#7D581B] shrink-0 mt-0.5" />
                  <span>{solo.address}</span>
                </p>
                <p className="text-sm font-medium text-[#2C1A12] mt-3">
                  {solo.phoneDisplay}
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2.5">
                <a
                  href={buildWhatsAppUrl(
                    "Halo Showroom Solo Batik Riana Kesuma, saya ingin berkunjung atau berkonsultasi mengenai koleksi batik.",
                    1,
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[42px] px-3 bg-[#4A2511] hover:bg-[#3B1D0D] text-[#FAF7F2] text-xs font-medium rounded-[2px] inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={solo.phoneHref}
                  className="min-h-[42px] px-3 bg-[#FAF7F2] border border-[#E3D7C7] hover:border-[#4A2511] text-[#2C1A12] text-xs font-medium rounded-[2px] inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#4A2511]" />
                  <span>Telepon</span>
                </a>
              </div>
            </div>

            <div className="p-6 sm:p-7 bg-[#F2EAE0]/65 border border-[#E3D7C7] rounded-[2px] flex flex-col justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#7D581B] font-medium">
                  03 / Retail
                </p>
                <h3 className="font-editorial text-2xl text-[#2C1A12] mt-2 leading-snug font-normal">
                  Gerai resmi
                </h3>
                <ul className="mt-4 space-y-2 text-sm text-[#5E483C]">
                  {STORE_INFO.retailCounters.map((counter) => (
                    <li key={counter}>{counter}</li>
                  ))}
                </ul>
              </div>

              <Link
                to="/katalog"
                className="mt-6 min-h-[42px] px-4 bg-[#FAF7F2] border border-[#E3D7C7] hover:border-[#4A2511] text-[#2C1A12] text-xs font-medium rounded-[2px] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>Lihat koleksi online</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#7D581B]" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
