import DetailPage from "./DetailPage";
import Slider from "react-slick";

const companies = [
  {
    id: 1,
    src: "https://res.cloudinary.com/dpqggtyjw/image/upload/v1769667095/carousel1_m1paur.png",
    alt: "company 1",
  },
  {
    id: 2,
    src: "https://res.cloudinary.com/dpqggtyjw/image/upload/v1769667368/carousel2_sw7gbm.png",
    alt: "company 2",
  },
  {
    id: 3,
    src: "https://res.cloudinary.com/dpqggtyjw/image/upload/v1769667381/carousel3_wt0vwm.png",
    alt: "company 3",
  },
  {
    id: 4,
    src: "https://res.cloudinary.com/dpqggtyjw/image/upload/v1769667380/carousel4_qjkmkr.png",
    alt: "company 4",
  },
  {
    id: 5,
    src: "https://res.cloudinary.com/dpqggtyjw/image/upload/v1769667381/carousel5_e6wffe.png",
    alt: "company 5",
  },
  {
    id: 6,
    src: "https://res.cloudinary.com/dpqggtyjw/image/upload/v1769667380/carousel6_i8svdb.png",
    alt: "company 6",
  },
];

const settings = {
  dots: false,
  autoplay: true,
  autoplaySpeed: 0,
  speed: 5000,
  cssEase: "linear",
  infinite: true,
  slidesToShow: 5,
  slidesToScroll: 1,
  arrows: false,
  pauseOnHover: false,
  responsive: [
    { breakpoint: 1024, settings: { slidesToShow: 4 } },
    { breakpoint: 768, settings: { slidesToShow: 3 } },
    {
      breakpoint: 480,
      settings: {
        slidesToShow: 2,
        centerMode: true,
        centerPadding: "20px",
      },
    },
  ],
};

const Company = () => {
  return (
    <div className="w-full min-w-0 overflow-hidden bg-white dark:bg-gray-900">
      {/* Company Certifications */}
      <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 md:py-12">
        <div className="text-center mb-8 md:mb-12">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold leading-tight text-gray-900 dark:text-white">
            We Provide Certifications for Trainings Mandated by
          </h1>
        </div>

        <div className="w-full min-w-0 company-slider">
          <Slider {...settings}>
            {companies.map(({ id, src, alt }) => (
              <div key={id} className="outline-none">
                <div className="flex items-center justify-center h-16 sm:h-20 md:h-24 px-3 sm:px-4">
                  <img
                    src={src}
                    alt={alt}
                    loading="lazy"
                    className="block max-w-full max-h-12 sm:max-h-14 md:max-h-16 w-auto object-contain"
                  />
                </div>
              </div>
            ))}
          </Slider>
        </div>
      </section>

      {/* Detail Section */}
      <section className="w-full min-w-0 mt-10 md:mt-20">
        <DetailPage />
      </section>
    </div>
  );
};

export default Company;
