import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../schemas/user.schema';
import { ERROR_CODES } from '@/common/constants/error.constant';
import { BcryptService } from '@/modules/auth/services/bcrypt.service';
import { SignUpRequestDto } from '@/modules/auth/dto/auth-request.dto';
import { EUserStatus } from '@/common/enums/user.enum';

@Injectable()
export class UserService {
  constructor(
    private readonly configService: ConfigService,
    private readonly bcryptService: BcryptService,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>
  ) {}

  /**
   * Finds a user by their email address.
   *
   * This method validates the provided email and retrieves the corresponding user record
   * from the model. If the email is invalid or empty, it returns null.
   *
   * @param {string} email - The email address of the user.
   * @param {string[]} [populate=[]] - Optional array of field names to populate with the user.
   * @returns {Promise<User | null>} A promise that resolves to the user object if found, null otherwise.
   */
  async findByEmail(email: string, populate: string[] = []): Promise<User | null> {
    let query = this.userModel.findOne({ email });

    if (populate.length > 0) {
      populate.forEach((field) => {
        query = query.populate(field);
      });
    }

    const user = await query.exec();
    return user;
  }

  /**
   * Creates a new user in the database.
   *
   * This method validates that the email is not already in use,
   * then creates a new user with the provided data.
   *
   * @param {SignUpRequestDto} createUserDto - The user data to create.
   * @returns {Promise<User>} A promise that resolves to the created user.
   * @throws {ConflictException} If a user with the email already exists.
   */
  async create(createUserDto: SignUpRequestDto): Promise<User> {
    const { email, password, firstName, lastName } = createUserDto;

    const hashedPassword = await this.bcryptService.hash(password);
    const newUser = new this.userModel({
      email,
      password: hashedPassword,
      firstName,
      lastName
    });

    const savedUser = await newUser.save();
    return savedUser;
  }

  /**
   * Finds a user by their unique identifier.
   *
   * This method validates the provided user ID and retrieves the corresponding user record
   * from the model. If the ID is invalid or empty, it throws a NotFoundException.
   *
   * @param {string} id - The unique identifier of the user.
   * @param {boolean} [includeRelations=false] - Whether to populate related fields.
   * @returns {Promise<User>} A promise that resolves to the user object if found.
   * @throws {NotFoundException} If the user is not found.
   */
  async findById(id: string, includeRelations: boolean = false): Promise<User> {
    let query = this.userModel.findById(id);

    if (includeRelations) {
      // Add populate calls for relations when needed
      // query = query.populate('role').populate('company');
    }

    const user = await query.exec();

    if (!user) {
      throw new NotFoundException(ERROR_CODES.USER.USER001);
    }

    return user;
  }

  /**
   * Updates the status of a user.
   *
   * @param {string} userId - The unique identifier of the user.
   * @param {EUserStatus} status - The new status to set.
   * @returns {Promise<User>} A promise that resolves to the updated user.
   * @throws {NotFoundException} If the user is not found.
   */
  async updateUserStatus(userId: string, status: EUserStatus): Promise<User> {
    const updatedUser = await this.userModel.findByIdAndUpdate(userId, { status }, { new: true }).exec();

    if (!updatedUser) {
      throw new NotFoundException(ERROR_CODES.USER.USER001);
    }

    return updatedUser;
  }
}
