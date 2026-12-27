import { asClass, asValue, createContainer, InjectionMode, Lifetime, type AwilixContainer } from 'awilix';
import { env } from 'src/shared/config/env';

import { MongoUploadRepository } from 'src/modules/uploads/infrastructure/persistence/mongo-upload.repository';
import { CloudinaryMediaStorage } from 'src/modules/uploads/infrastructure/media/cloudinary-media.storage';
import { MongoUploadUsage } from 'src/modules/uploads/infrastructure/persistence/mongo-upload-usage';
import { SharpImagePlaceholderGenerator } from 'src/modules/uploads/infrastructure/media/sharp-image-placeholder.generator';
import { UploadService } from 'src/modules/uploads/application/upload.service';
import { UploadController } from 'src/modules/uploads/infrastructure/http/upload.controller';
import { OrphanUploadsCleanupJob } from 'src/modules/uploads/infrastructure/jobs/orphan-uploads-cleanup.job';

import { MongoAboutRepository } from 'src/modules/about/infrastructure/persistence/mongo-about.repository';
import { CreateAboutUseCase } from 'src/modules/about/application/create-about.use-case';
import { ListAboutUseCase } from 'src/modules/about/application/list-about.use-case';
import { GetAboutUseCase } from 'src/modules/about/application/get-about.use-case';
import { UpdateAboutUseCase } from 'src/modules/about/application/update-about.use-case';
import { DeleteAboutUseCase } from 'src/modules/about/application/delete-about.use-case';
import { AboutController } from 'src/modules/about/infrastructure/http/about.controller';

import { MongoProjectRepository } from 'src/modules/projects/infrastructure/persistence/mongo-project.repository';
import { CreateProjectUseCase } from 'src/modules/projects/application/create-project.use-case';
import { ListProjectsUseCase } from 'src/modules/projects/application/list-projects.use-case';
import { GetProjectUseCase } from 'src/modules/projects/application/get-project.use-case';
import { UpdateProjectUseCase } from 'src/modules/projects/application/update-project.use-case';
import { DeleteProjectUseCase } from 'src/modules/projects/application/delete-project.use-case';
import { ProjectController } from 'src/modules/projects/infrastructure/http/project.controller';

import { MongoTechnicalSkillRepository } from 'src/modules/skills-technical/infrastructure/persistence/mongo-technical-skill.repository';
import { CreateTechnicalSkillUseCase } from 'src/modules/skills-technical/application/create-technical-skill.use-case';
import { ListTechnicalSkillsUseCase } from 'src/modules/skills-technical/application/list-technical-skills.use-case';
import { GetTechnicalSkillUseCase } from 'src/modules/skills-technical/application/get-technical-skill.use-case';
import { UpdateTechnicalSkillUseCase } from 'src/modules/skills-technical/application/update-technical-skill.use-case';
import { DeleteTechnicalSkillUseCase } from 'src/modules/skills-technical/application/delete-technical-skill.use-case';
import { TechnicalSkillController } from 'src/modules/skills-technical/infrastructure/http/technical-skill.controller';

import { MongoProfessionalSkillRepository } from 'src/modules/skills-professional/infrastructure/persistence/mongo-professional-skill.repository';
import { CreateProfessionalSkillUseCase } from 'src/modules/skills-professional/application/create-professional-skill.use-case';
import { ListProfessionalSkillsUseCase } from 'src/modules/skills-professional/application/list-professional-skills.use-case';
import { GetProfessionalSkillUseCase } from 'src/modules/skills-professional/application/get-professional-skill.use-case';
import { UpdateProfessionalSkillUseCase } from 'src/modules/skills-professional/application/update-professional-skill.use-case';
import { DeleteProfessionalSkillUseCase } from 'src/modules/skills-professional/application/delete-professional-skill.use-case';
import { ProfessionalSkillController } from 'src/modules/skills-professional/infrastructure/http/professional-skill.controller';
import { MongoServiceRepository } from 'src/modules/services/infrastructure/persistence/mongo-service.repository';
import { CreateServiceUseCase } from 'src/modules/services/application/create-service.use-case';
import { ListServicesUseCase } from 'src/modules/services/application/list-services.use-case';
import { GetServiceUseCase } from 'src/modules/services/application/get-service.use-case';
import { UpdateServiceUseCase } from 'src/modules/services/application/update-service.use-case';
import { DeleteServiceUseCase } from 'src/modules/services/application/delete-service.use-case';
import { ServiceController } from 'src/modules/services/infrastructure/http/service.controller';
import { MongoCategoryRepository } from 'src/modules/categories/infrastructure/persistence/mongo-category.repository';
import { CreateCategoryUseCase } from 'src/modules/categories/application/create-category.use-case';
import { ListCategoriesUseCase } from 'src/modules/categories/application/list-categories.use-case';
import { GetCategoryUseCase } from 'src/modules/categories/application/get-category.use-case';
import { UpdateCategoryUseCase } from 'src/modules/categories/application/update-category.use-case';
import { DeleteCategoryUseCase } from 'src/modules/categories/application/delete-category.use-case';
import { CategoryController } from 'src/modules/categories/infrastructure/http/category.controller';

import { MongoMessageRepository } from 'src/modules/messages/infrastructure/persistence/mongo-message.repository';
import { NodemailerMailSender } from 'src/shared/infrastructure/mail/sender/nodemailer-mail.sender';
import { CreateMessageUseCase } from 'src/modules/messages/application/create-message.use-case';
import { MessageController } from 'src/modules/messages/infrastructure/http/message.controller';

import { SocketNotificationPublisher } from 'src/shared/realtime/websocket/socket-notification.publisher';
import { NotifyAllUseCase } from 'src/modules/notification/application/notify-all.use-case';
import { NotificationController } from 'src/modules/notification/infrastructure/http/notification.controller';

export interface Cradle {
  uploadRepository: MongoUploadRepository;
  mediaStorage: CloudinaryMediaStorage;
  uploadUsage: MongoUploadUsage;
  imagePlaceholderGenerator: SharpImagePlaceholderGenerator;
  uploadService: UploadService;
  uploadController: UploadController;
  orphanUploadsCleanupJob: OrphanUploadsCleanupJob;

  aboutRepository: MongoAboutRepository;
  createAboutUseCase: CreateAboutUseCase;
  listAboutUseCase: ListAboutUseCase;
  getAboutUseCase: GetAboutUseCase;
  updateAboutUseCase: UpdateAboutUseCase;
  deleteAboutUseCase: DeleteAboutUseCase;
  aboutController: AboutController;

  projectRepository: MongoProjectRepository;
  createProjectUseCase: CreateProjectUseCase;
  listProjectsUseCase: ListProjectsUseCase;
  getProjectUseCase: GetProjectUseCase;
  updateProjectUseCase: UpdateProjectUseCase;
  deleteProjectUseCase: DeleteProjectUseCase;
  projectController: ProjectController;

  technicalSkillRepository: MongoTechnicalSkillRepository;
  createTechnicalSkillUseCase: CreateTechnicalSkillUseCase;
  listTechnicalSkillsUseCase: ListTechnicalSkillsUseCase;
  getTechnicalSkillUseCase: GetTechnicalSkillUseCase;
  updateTechnicalSkillUseCase: UpdateTechnicalSkillUseCase;
  deleteTechnicalSkillUseCase: DeleteTechnicalSkillUseCase;
  technicalSkillController: TechnicalSkillController;

  professionalSkillRepository: MongoProfessionalSkillRepository;
  createProfessionalSkillUseCase: CreateProfessionalSkillUseCase;
  listProfessionalSkillsUseCase: ListProfessionalSkillsUseCase;
  getProfessionalSkillUseCase: GetProfessionalSkillUseCase;
  updateProfessionalSkillUseCase: UpdateProfessionalSkillUseCase;
  deleteProfessionalSkillUseCase: DeleteProfessionalSkillUseCase;
  professionalSkillController: ProfessionalSkillController;

  serviceRepository: MongoServiceRepository;
  createServiceUseCase: CreateServiceUseCase;
  listServicesUseCase: ListServicesUseCase;
  getServiceUseCase: GetServiceUseCase;
  updateServiceUseCase: UpdateServiceUseCase;
  deleteServiceUseCase: DeleteServiceUseCase;
  serviceController: ServiceController;

  categoryRepository: MongoCategoryRepository;
  createCategoryUseCase: CreateCategoryUseCase;
  listCategoriesUseCase: ListCategoriesUseCase;
  getCategoryUseCase: GetCategoryUseCase;
  updateCategoryUseCase: UpdateCategoryUseCase;
  deleteCategoryUseCase: DeleteCategoryUseCase;
  categoryController: CategoryController;

  messageRepository: MongoMessageRepository;
  mailSender: NodemailerMailSender;
  createMessageUseCase: CreateMessageUseCase;
  messageController: MessageController;

  publisher: SocketNotificationPublisher;
  notifyAllUseCase: NotifyAllUseCase;
  notificationController: NotificationController;

  folder: string;
}

export type Container = AwilixContainer<Cradle>;

export const buildContainer = (): Container => {
  const container = createContainer<Cradle>({
    injectionMode: InjectionMode.CLASSIC,
    strict: true,
  });

  container.register({
    uploadRepository: asClass(MongoUploadRepository, { lifetime: Lifetime.SINGLETON }),
    mediaStorage: asClass(CloudinaryMediaStorage, { lifetime: Lifetime.SINGLETON }),
    uploadUsage: asClass(MongoUploadUsage, { lifetime: Lifetime.SINGLETON }),
    imagePlaceholderGenerator: asClass(SharpImagePlaceholderGenerator, { lifetime: Lifetime.SINGLETON }),
    uploadService: asClass(UploadService, { lifetime: Lifetime.SINGLETON }),
    uploadController: asClass(UploadController, { lifetime: Lifetime.SINGLETON }),
    orphanUploadsCleanupJob: asClass(OrphanUploadsCleanupJob, { lifetime: Lifetime.SINGLETON }),

    aboutRepository: asClass(MongoAboutRepository, { lifetime: Lifetime.SINGLETON }),
    createAboutUseCase: asClass(CreateAboutUseCase, { lifetime: Lifetime.SINGLETON }),
    listAboutUseCase: asClass(ListAboutUseCase, { lifetime: Lifetime.SINGLETON }),
    getAboutUseCase: asClass(GetAboutUseCase, { lifetime: Lifetime.SINGLETON }),
    updateAboutUseCase: asClass(UpdateAboutUseCase, { lifetime: Lifetime.SINGLETON }),
    deleteAboutUseCase: asClass(DeleteAboutUseCase, { lifetime: Lifetime.SINGLETON }),
    aboutController: asClass(AboutController, { lifetime: Lifetime.SINGLETON }),

    projectRepository: asClass(MongoProjectRepository, { lifetime: Lifetime.SINGLETON }),
    createProjectUseCase: asClass(CreateProjectUseCase, { lifetime: Lifetime.SINGLETON }),
    listProjectsUseCase: asClass(ListProjectsUseCase, { lifetime: Lifetime.SINGLETON }),
    getProjectUseCase: asClass(GetProjectUseCase, { lifetime: Lifetime.SINGLETON }),
    updateProjectUseCase: asClass(UpdateProjectUseCase, { lifetime: Lifetime.SINGLETON }),
    deleteProjectUseCase: asClass(DeleteProjectUseCase, { lifetime: Lifetime.SINGLETON }),
    projectController: asClass(ProjectController, { lifetime: Lifetime.SINGLETON }),

    technicalSkillRepository: asClass(MongoTechnicalSkillRepository, { lifetime: Lifetime.SINGLETON }),
    createTechnicalSkillUseCase: asClass(CreateTechnicalSkillUseCase, { lifetime: Lifetime.SINGLETON }),
    listTechnicalSkillsUseCase: asClass(ListTechnicalSkillsUseCase, { lifetime: Lifetime.SINGLETON }),
    getTechnicalSkillUseCase: asClass(GetTechnicalSkillUseCase, { lifetime: Lifetime.SINGLETON }),
    updateTechnicalSkillUseCase: asClass(UpdateTechnicalSkillUseCase, { lifetime: Lifetime.SINGLETON }),
    deleteTechnicalSkillUseCase: asClass(DeleteTechnicalSkillUseCase, { lifetime: Lifetime.SINGLETON }),
    technicalSkillController: asClass(TechnicalSkillController, { lifetime: Lifetime.SINGLETON }),

    professionalSkillRepository: asClass(MongoProfessionalSkillRepository, { lifetime: Lifetime.SINGLETON }),
    createProfessionalSkillUseCase: asClass(CreateProfessionalSkillUseCase, { lifetime: Lifetime.SINGLETON }),
    listProfessionalSkillsUseCase: asClass(ListProfessionalSkillsUseCase, { lifetime: Lifetime.SINGLETON }),
    getProfessionalSkillUseCase: asClass(GetProfessionalSkillUseCase, { lifetime: Lifetime.SINGLETON }),
    updateProfessionalSkillUseCase: asClass(UpdateProfessionalSkillUseCase, { lifetime: Lifetime.SINGLETON }),
    deleteProfessionalSkillUseCase: asClass(DeleteProfessionalSkillUseCase, { lifetime: Lifetime.SINGLETON }),
    professionalSkillController: asClass(ProfessionalSkillController, { lifetime: Lifetime.SINGLETON }),

    serviceRepository: asClass(MongoServiceRepository, { lifetime: Lifetime.SINGLETON }),
    createServiceUseCase: asClass(CreateServiceUseCase, { lifetime: Lifetime.SINGLETON }),
    listServicesUseCase: asClass(ListServicesUseCase, { lifetime: Lifetime.SINGLETON }),
    getServiceUseCase: asClass(GetServiceUseCase, { lifetime: Lifetime.SINGLETON }),
    updateServiceUseCase: asClass(UpdateServiceUseCase, { lifetime: Lifetime.SINGLETON }),
    deleteServiceUseCase: asClass(DeleteServiceUseCase, { lifetime: Lifetime.SINGLETON }),
    serviceController: asClass(ServiceController, { lifetime: Lifetime.SINGLETON }),

    categoryRepository: asClass(MongoCategoryRepository, { lifetime: Lifetime.SINGLETON }),
    createCategoryUseCase: asClass(CreateCategoryUseCase, { lifetime: Lifetime.SINGLETON }),
    listCategoriesUseCase: asClass(ListCategoriesUseCase, { lifetime: Lifetime.SINGLETON }),
    getCategoryUseCase: asClass(GetCategoryUseCase, { lifetime: Lifetime.SINGLETON }),
    updateCategoryUseCase: asClass(UpdateCategoryUseCase, { lifetime: Lifetime.SINGLETON }),
    deleteCategoryUseCase: asClass(DeleteCategoryUseCase, { lifetime: Lifetime.SINGLETON }),
    categoryController: asClass(CategoryController, { lifetime: Lifetime.SINGLETON }),

    messageRepository: asClass(MongoMessageRepository, { lifetime: Lifetime.SINGLETON }),
    mailSender: asClass(NodemailerMailSender, { lifetime: Lifetime.SINGLETON }),
    createMessageUseCase: asClass(CreateMessageUseCase, { lifetime: Lifetime.SINGLETON }),
    messageController: asClass(MessageController, { lifetime: Lifetime.SINGLETON }),

    publisher: asClass(SocketNotificationPublisher, { lifetime: Lifetime.SINGLETON }),
    notifyAllUseCase: asClass(NotifyAllUseCase, { lifetime: Lifetime.SINGLETON }),
    notificationController: asClass(NotificationController, { lifetime: Lifetime.SINGLETON }),

    folder: asValue(env.CLOUDINARY_FOLDER),
  });

  return container;
};
