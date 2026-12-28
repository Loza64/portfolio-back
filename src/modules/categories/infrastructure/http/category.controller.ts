import { Request, Response } from 'express';
import { readPagination, toPublicPage } from 'src/shared/infrastructure/http/pagination.http';
import { CreateCategoryUseCase } from 'src/modules/categories/application/use-cases/create-category.use-case';
import { ListCategoriesUseCase } from 'src/modules/categories/application/use-cases/list-categories.use-case';
import { GetCategoryUseCase } from 'src/modules/categories/application/use-cases/get-category.use-case';
import { UpdateCategoryUseCase } from 'src/modules/categories/application/use-cases/update-category.use-case';
import { DeleteCategoryUseCase } from 'src/modules/categories/application/use-cases/delete-category.use-case';

export class CategoryController {
  constructor(
    private readonly createCategoryUseCase: CreateCategoryUseCase,
    private readonly listCategoriesUseCase: ListCategoriesUseCase,
    private readonly getCategoryUseCase: GetCategoryUseCase,
    private readonly updateCategoryUseCase: UpdateCategoryUseCase,
    private readonly deleteCategoryUseCase: DeleteCategoryUseCase,
  ) { }

  create = async (req: Request, res: Response): Promise<void> => {
    const category = await this.createCategoryUseCase.execute(req.body);
    res.status(201).json(category.toPublic());
  };

  findAll = async (req: Request, res: Response): Promise<void> => {
    const page = await this.listCategoriesUseCase.execute(readPagination(req));
    res.status(200).json(toPublicPage(page));
  };

  findOne = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const category = await this.getCategoryUseCase.execute(req.params.id);
    res.status(200).json(category.toPublic());
  };

  update = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const category = await this.updateCategoryUseCase.execute(req.params.id, req.body);
    res.status(200).json(category.toPublic());
  };

  remove = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    await this.deleteCategoryUseCase.execute(req.params.id);
    res.status(204).end();
  };
}
