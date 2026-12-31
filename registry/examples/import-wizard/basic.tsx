"use client";

import { ImportWizard } from "@/components/presets/import-wizard";
import { fields } from "./fields";

// Sample content. It has the mistakes that real files have.
const sampleFile = `Customer;E-mail;Mobile;Place;Type;Internal no.
Julia Brandt;julia@lumenlabs.example;+43 1 555 0134;Vienna;Team;1001
"Weber, Jonas";jonas@weberdata.example;+49 30 555 0177;Berlin;Free;1002
Rita Campos;rita.campos@nordlys;+44 113 555 0102;Leeds;Team;1003
"Studio ""Nordlys""";hello@nordlys.example;+351 21 555 0190;Lisbon;Buisness;1004
David Stern;david@fjordbank.example;555;Ghent;Team;1005
Ida Holm;ida@holm.example;+47 22 55 50 14;Oslo;Buisness;1006
Theo Brandt;julia@lumenlabs.example;+351 22 555 0111;Porto;Free;1007
;office@harborfinance.example;+47 22 55 50 88;Oslo;Buisness;1008
Abby Moore;abby@shawhealth.example;;Graz;team;1009
"Nora Hughes
(Harbor Finance)";nora@harborfinance.example;+32 9 555 0166;Ghent;Buisness;1010
Tomas Novak;tomas@novak.example;+43 316 555 012;Graz;Free;1011
Ines Costa;ines@costa.example;+351 21 555 0145;Lisbon;Team;1012
`;

// Stands in for your server. It takes a moment and always works.
const save = () => new Promise((resolve) => setTimeout(resolve, 700));

export default function ImportWizardBasic() {
  return <ImportWizard fields={fields} one="customer" many="customers" onImport={save} sampleFile={sampleFile} />;
}
