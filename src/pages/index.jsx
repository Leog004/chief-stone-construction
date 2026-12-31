import ConsultationModalProvider, { ConsultationLink } from "@components/ConsultationModal";
import Layouts from "@layouts/Layouts";


import BehindTheBuildPreview from "@components/sections/BehindTheBuildPreview";
import FacebookPreview from "@components/sections/FacebookPreview";
import { consultationPosts, getBehindTheBuildData } from "@library/behind-the-build";
import ConsultationForm from "@components/ConsultationForm";
import RenovationSection from "@components/sections/Renovation";
import Hero3Section from "@components/sections/Hero3";

const Home3 = (props) => {
  return (
    <ConsultationModalProvider posts={props.posts}>
    <Layouts homeHeader>
      <>
        <Hero3Section />
        <section className="gap contact-form-2 home-consultation" id="consultation" aria-label="Free consultation">
          <div className="container">
            <ConsultationLink className="consultation-bar">
              Start your free consultation <span aria-hidden="true">→</span>
            </ConsultationLink>
            <div className="row gy-4 consultation-inline">
              <div className="col-lg-4">
                <div className="data home-consultation-intro">
                  <span>Let’s plan your next project</span>
                  <h2 id="home-consultation-title">Start your free consultation.</h2>
                  <p>Choose your services and tell us what matters most. We’ll help you explore materials, scope and next steps.</p>
                  <p>Not sure about measurements or budget? That’s okay—you can leave those details for our conversation.</p>
                </div>
              </div>
              <div className="col-lg-8">
                <div className="data"><ConsultationForm posts={props.posts} /></div>
              </div>
            </div>
          </div>
        </section>
        <BehindTheBuildPreview {...props.buildPreview} />
        <FacebookPreview />
        <RenovationSection />
      </>
    </Layouts>
    </ConsultationModalProvider>
  );
};
export default Home3;

export async function getStaticProps() {
  const journal = getBehindTheBuildData();
  const featuredIds = ['project-01', 'project-04', 'project-10', 'project-05'];
  const featured = featuredIds.map(id => journal.series.find(item => item.id === id)).filter(Boolean);
  const buildPreview = {
    series: featured.length ? featured : journal.series.slice(0, 4),
    totalPhotos: journal.posts.filter(post => post.type === 'image').length,
    totalSeries: journal.series.length,
  };

  return {
    props: {
      buildPreview, posts: consultationPosts(journal.posts),
    },
  };
}
