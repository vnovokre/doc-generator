import { Router, Response } from 'express';
import { Template } from '../models/Template';
import { auth, requireRole, AuthRequest } from '../middleware/auth';
import { htmlToPdf, fillTemplate, fillAndPdf } from '../services/pdf';

const router = Router();

router.get('/', auth, async (_req: AuthRequest, res: Response): Promise<void> => {
  const list = await Template.findAll({
    attributes: ['id', 'name', 'formSchema', 'createdAt'],
    order: [['id', 'ASC']],
  });
  res.json(list);
});

router.get('/:id', auth, async (req: AuthRequest, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: 'Invalid id' });
    return;
  }
  const t = await Template.findByPk(id);
  if (!t) {
    res.status(404).json({ error: 'Template not found' });
    return;
  }
  res.json({ id: t.id, name: t.name, htmlContent: t.htmlContent, formSchema: t.formSchema });
});

router.post('/', auth, requireRole('ADMIN'), async (req: AuthRequest, res: Response): Promise<void> => {
  const { name, htmlContent, formSchema } = req.body as {
    name?: string;
    htmlContent?: string;
    formSchema?: unknown;
  };
  if (!name || !htmlContent) {
    res.status(400).json({ error: 'name and htmlContent required' });
    return;
  }
  const schema = Array.isArray(formSchema) ? formSchema : [];
  const t = await Template.create({
    name,
    htmlContent,
    formSchema: schema as unknown as object,
  });
  res.status(201).json({
    id: t.id,
    name: t.name,
    formSchema: t.formSchema,
    createdAt: t.createdAt,
  });
});

router.put('/:id', auth, requireRole('ADMIN'), async (req: AuthRequest, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: 'Invalid id' });
    return;
  }
  const t = await Template.findByPk(id);
  if (!t) {
    res.status(404).json({ error: 'Template not found' });
    return;
  }
  const { name, htmlContent, formSchema } = req.body as {
    name?: string;
    htmlContent?: string;
    formSchema?: unknown;
  };
  if (name !== undefined) t.name = name;
  if (htmlContent !== undefined) t.htmlContent = htmlContent;
  if (formSchema !== undefined) t.formSchema = (Array.isArray(formSchema) ? formSchema : []) as unknown as Template['formSchema'];
  await t.save();
  res.json(t);
});

router.delete('/:id', auth, requireRole('ADMIN'), async (req: AuthRequest, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: 'Invalid id' });
    return;
  }
  const t = await Template.findByPk(id);
  if (!t) {
    res.status(404).json({ error: 'Template not found' });
    return;
  }
  await t.destroy();
  res.status(204).send();
});

router.post('/:id/generate', auth, async (req: AuthRequest, res: Response): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: 'Invalid id' });
    return;
  }
  const t = await Template.findByPk(id);
  if (!t) {
    res.status(404).json({ error: 'Template not found' });
    return;
  }
  const data = (req.body?.data ?? req.body) as Record<string, string>;
  const pdf = await fillAndPdf(t.htmlContent, data ?? {});
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(t.name)}.pdf"`);
  res.send(pdf);
});

export default router;
