import { laserGuidePosts } from './laserGuidePosts';
import { clinicNewsPosts } from './openingPosts';
import { patientGuidePosts } from './patientGuidePosts';

export const siteBlogPosts = [...laserGuidePosts, ...patientGuidePosts, ...clinicNewsPosts];
