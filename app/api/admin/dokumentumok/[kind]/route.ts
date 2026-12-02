import { authorizeStaff } from '@/lib/staffAuth';
import { noStoreJson } from '@/lib/serverSecurity';
import { currentClinicMonth, isStaffDocumentMonth, staffDocumentDefinitions } from '@/lib/staffDocuments/catalog';
import { generateStaffDocument } from '@/lib/staffDocuments/pdf';

export const runtime = 'nodejs';

export async function GET(request: Request, { params }: { params: Promise<{ kind: string }> }) {
  const access = await authorizeStaff(request, 'assistant');
  if (access.error) return access.error;

  const { kind } = await params;
  const document = staffDocumentDefinitions.find(item => item.id === kind);
  if (!document) return noStoreJson({ error: 'Ismeretlen nyomtatvány.' }, { status: 404 });

  const query = new URL(request.url).searchParams;
  const months = query.getAll('month');
  const month = months[0] ?? currentClinicMonth();
  if (months.length > 1 || !isStaffDocumentMonth(month)) {
    return noStoreJson({ error: 'A hónapot ÉÉÉÉ-HH formában adja meg.' }, { status: 400 });
  }

  try {
    const data = await generateStaffDocument(document.id, month);
    const filename = `crown-dental-${document.id}${document.monthly ? '-' + month : ''}.pdf`;
    const disposition = document.id === 'orvosi-igazolas' && query.get('view') === 'inline' ? 'inline' : 'attachment';
    return new Response(new Uint8Array(data), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `${disposition}; filename="${filename}"`,
        'Cache-Control': 'private, no-store',
        'Vary': 'Cookie',
        'X-Content-Type-Options': 'nosniff',
        'X-Robots-Tag': 'noindex, nofollow, noarchive',
      },
    });
  } catch {
    console.error('staff_document_generation_failed', document.id);
    return noStoreJson({ error: 'A PDF elkészítése nem sikerült. Próbálja újra.' }, { status: 500 });
  }
}
