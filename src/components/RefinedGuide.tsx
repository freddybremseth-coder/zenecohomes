import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Article } from "@/lib/content";
import { renderInlineContent } from "@/components/ArticleView";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SiteHeader } from "@/components/SiteHeader";
import { Footer } from "@/components/Footer";
import { AffordabilityCalculator } from "@/components/AffordabilityCalculator";
import { MortgageCalculator } from "@/components/MortgageCalculator";
import { homeLanguageLinks } from "@/lib/i18n";

type GuideAuthor = { name: string; href: string; image: string; role: string; bio: string };
const BASE = "https://www.zenecohomes.com";
function sectionId(heading: string) {
  return heading.toLowerCase().replace(/æ/g,"ae").replace(/ø/g,"o").replace(/å/g,"a").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
}

export function RefinedGuide({article, author}: {article: Article; author: GuideAuthor}) {
  const isMortgage = article.slug === "boliglan-spansk-bank-nordmenn";
  const shortTitle = isMortgage ? "Boliglån i Spania" : "Finansiere bolig i Spania";
  const faqTitle = isMortgage ? "Vanlige spørsmål om boliglån i Spania" : "Vanlige spørsmål om finansiering av bolig i Spania";
  const canonical = BASE + "/guide/" + article.slug;
  const authorSchema = {"@type":"Person", name:author.name,url:BASE+author.href};
  const schemas = [
    {"@context":"https://schema.org","@type":"Article",headline:article.title,description:article.seoDescription,datePublished:article.date,dateModified:article.updated,image:BASE+article.image,author:authorSchema,publisher:{"@type":"Organization",name:"Zen Eco Homes",url:BASE},mainEntityOfPage:canonical},
    {"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"Forside",item:BASE},{"@type":"ListItem",position:2,name:"Guide",item:BASE+"/guide"},{"@type":"ListItem",position:3,name:article.title,item:canonical}]},
    ...(article.faq.length ? [{"@context":"https://schema.org","@type":"FAQPage",mainEntity:article.faq.map(item=>({"@type":"Question",name:item.question,acceptedAnswer:{"@type":"Answer",text:item.answer}}))}] : [])
  ];
  const date = new Intl.DateTimeFormat("nb-NO",{dateStyle:"long",timeZone:"UTC"}).format(new Date(article.updated));
  const groups: {main: Article["sections"][number]; children: Article["sections"]}[] = [];
  for (const section of article.sections) {
    if (!section.headingLevel || section.headingLevel===2 || !groups.length) groups.push({main:section,children:[]});
    else groups[groups.length-1].children.push(section);
  }
  function renderSection(section: Article["sections"][number]) {
    const Heading = section.headingLevel===4 ? "h4" : section.headingLevel===3 ? "h3" : "h2";
    return <div className="refined-guide-content" key={section.heading} id={section.headingLevel===2||!section.headingLevel?undefined:sectionId(section.heading)}>
      <Heading>{section.heading}</Heading>
      {section.body?.map((p,i)=><p key={i}>{renderInlineContent(p)}</p>)}
      {section.stepOverview && <div className="buying-guide-steps"><p><strong>Låneprosessen kort oppsummert</strong></p><ol>{article.sections.filter(s=>/^[1-8]\. /.test(s.heading)).map(s=><li key={s.heading}><a href={"#"+sectionId(s.heading)}>{s.heading.replace(/^[1-8]\. /,"")}</a></li>)}</ol></div>}
      {section.bullets?.length ? <ul className="article-bullets">{section.bullets.map((b,i)=><li key={i}>{renderInlineContent(b)}</li>)}</ul> : null}
      {section.afterBullets?.map((p,i)=><p key={i}>{renderInlineContent(p)}</p>)}
      {section.extraBullets?.length ? <ul className="article-bullets">{section.extraBullets.map((b,i)=><li key={i}>{renderInlineContent(b)}</li>)}</ul> : null}
      {section.table && <div className="table-wrap" style={{overflowX:"auto"}}><table style={{minWidth:section.table.headers.length>2?480:360,width:"100%",textAlign:"left"}}><thead><tr>{section.table.headers.map((h,i)=><th scope="col" key={i}>{h}</th>)}</tr></thead><tbody>{section.table.rows.map((row,i)=><tr key={i}>{row.map((cell,j)=>j===0?<th scope="row" key={j}>{cell}</th>:<td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>}
      {section.tableNote && <p>{renderInlineContent(section.tableNote)}</p>}
      {section.calculator==="mortgage" && <div id="boliglanskalkulator" style={{width:"100%",maxWidth:780,minWidth:0,margin:"24px 0"}}><MortgageCalculator price={300000} locale="no" editablePrice editableEquity showPurchaseCosts={!isMortgage} /><p>Beregningen gjelder renter og avdrag ved uendret nominell rente. Gebyrer og forsikringer er ikke inkludert. {isMortgage?"Renten er et justerbart eksempel, ikke et banktilbud.":"Renten og kjøpsomkostningene er justerbare eksempler, ikke banktilbud."}</p></div>}
      {section.calculator==="affordability" && <div style={{width:"100%",maxWidth:780,minWidth:0,margin:"24px 0"}}><AffordabilityCalculator/></div>}
      {section.calculatorNote && <p>{renderInlineContent(section.calculatorNote)}</p>}
      {section.showCta && article.cta && <div className="hero-actions buying-guide-actions"><Link className="contact-button" href={article.cta.href}>{article.cta.label}<ArrowRight size={16}/></Link></div>}
    </div>;
  }
  return <main id="main-content" className="cornerstone-guide buying-guide-typography buying-guide-refined refined-editorial-guide" style={{textAlign:"left"}}>
    <SiteHeader languageLinks={homeLanguageLinks("no")} showBreadcrumbs={false}/>
    {schemas.map((schema,i)=><script key={i} type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>)}
    <section className="section cornerstone-section buying-guide-intro">
      <div className="buying-guide-breadcrumb"><Breadcrumbs locale="no" currentLabel={shortTitle}/></div>
      <div className="section-heading" style={{textAlign:"left",alignItems:"flex-start"}}>
        <h1 style={{position:"static",transform:"none",marginTop:0}}>{article.title}</h1>
        <div className="buying-guide-byline"><Image src={author.image} alt="" width={44} height={44} unoptimized={author.image.startsWith("data:")} style={{borderRadius:"50%",objectFit:"cover"}}/><div>Av <Link href={author.href}>{author.name}</Link> · {author.role}<br/><small>Oppdatert {date}</small></div></div>
        {article.intro.map((p,i)=><p key={i}>{renderInlineContent(p)}</p>)}
        <div className="hero-actions buying-guide-actions"><Link className="contact-button" href="/eiendommer">Se boliger til salgs i Spania</Link><Link className="text-button" href="/booking">Book en uforpliktende boligprat <ArrowRight size={16}/></Link></div>
      </div>
    </section>
    <div className="buying-guide-toc-wrap"><details className="buying-guide-toc"><summary>Innholdsfortegnelse</summary><nav aria-label="Innhold i guiden"><ul>{groups.map(({main})=><li key={main.heading}><a href={"#"+sectionId(main.heading)}>{main.heading}</a></li>)}{article.faq.length>0 && <li><a href="#faq">{faqTitle}</a></li>}</ul></nav></details></div>
    {groups.map(({main,children})=><section key={main.heading} id={sectionId(main.heading)} className="section cornerstone-section"><div className="section-heading" style={{textAlign:"left",alignItems:"flex-start"}}>{renderSection(main)}{children.map(renderSection)}</div></section>)}
    <section id="faq" className="section cornerstone-section">
      {article.faq.length>0 && <><div className="section-heading" style={{textAlign:"left"}}><h2>{faqTitle}</h2></div><div className="faq-accordion">{article.faq.map((item,i)=><details key={item.question} open={i===0}><summary><h3>{item.question}</h3></summary><p>{item.answer}</p></details>)}</div></>}
      <aside className="buying-guide-author" aria-label="Om forfatteren"><p><strong>Om forfatteren</strong></p><div className="buying-guide-person"><Image src={author.image} alt="" width={88} height={88} unoptimized={author.image.startsWith("data:")} style={{borderRadius:"50%",objectFit:"cover",flexShrink:0}}/><div><p><strong><Link href={author.href}>{author.name}</Link></strong></p><p>{author.role}</p><p>{author.bio}</p><Link href={author.href}>Bli bedre kjent med {isMortgage?author.name:"Andrea"}</Link></div></div></aside>
      <aside className="buying-guide-more"><p className="buying-guide-box-title">Utforsk våre guider om Spania</p><p>Vil du lære mer om kjøpsprosessen, boligkostnader, områder eller hvordan det er å eie bolig i Spania? I våre guider finner du praktisk informasjon som hjelper deg med å forberede boligkjøpet.</p><Link className="text-button" href="/guide">Se alle våre Spania-guider <ArrowRight size={16}/></Link></aside>
    </section>
    <Footer/>
  </main>;
}
