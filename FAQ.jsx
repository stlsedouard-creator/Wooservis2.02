import React from 'react';
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from '../components/ui/accordion';
import { HelpCircle, MessageCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { FAQ_DATA } from '../mock/mock';

const FAQ = () => {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center mb-10">
        <div className="inline-flex w-14 h-14 rounded-2xl bg-violet-500/10 items-center justify-center mb-4">
          <HelpCircle className="w-7 h-7 text-violet-400" />
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold mb-3">Foire aux questions</h1>
        <p className="text-muted-foreground">Tout ce que vous devez savoir sur Wooservis.</p>
      </div>

      <Accordion type="single" collapsible className="space-y-3">
        {FAQ_DATA.map((item, i) => (
          <AccordionItem key={i} value={`item-${i}`} className="border border-border bg-card rounded-xl px-5">
            <AccordionTrigger className="text-left font-semibold hover:no-underline">{item.q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{item.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <div className="mt-12 p-8 rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 to-card text-center">
        <MessageCircle className="w-10 h-10 text-violet-400 mx-auto mb-3" />
        <h3 className="text-xl font-bold mb-2">Une autre question ?</h3>
        <p className="text-muted-foreground mb-4">Notre équipe est disponible 24/7.</p>
        <Button className="bg-violet-500 hover:bg-violet-600 text-white">Contacter le support</Button>
      </div>
    </div>
  );
};

export default FAQ;
