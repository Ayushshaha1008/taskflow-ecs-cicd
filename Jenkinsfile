pipeline{

    agent any

    stages {
	stage("Package Installation")
	{
	    steps {
		
		sh 'npm ci'
	    }
	}

        stage("Test")
        {
            steps {

                sh 'npm test'

            }  
        }

        stage("Docker Build image")
        {
            steps {

                sh 'docker build -t taskflow:${GIT_COMMIT} .'

            }
        }

        stage("Trivy scanning")
        {
            steps{

                sh 'trivy image --exit-code 1 --severity CRITICAL taskflow:${GIT_COMMIT}'

            }
        }

        stage("Docker tagging")
        {
            steps{

                sh 'docker tag taskflow:${GIT_COMMIT} 857330789064.dkr.ecr.ap-south-1.amazonaws.com/taskflow:${GIT_COMMIT}'

            }
        }

        stage("ECR Authentication")
        {
            steps{
                withCredentials([
                    usernamePassword(
                        credentialsId: 'aws-ecr-credentials',
                        usernameVariable: 'AWS_ACCESS_KEY_ID',
                        passwordVariable: 'AWS_SECRET_ACCESS_KEY'
                    )
                    ])
                {
                   sh '''
                    set +x
                    aws ecr get-login-password --region ap-south-1 | docker login --username AWS --password-stdin 857330789064.dkr.ecr.ap-south-1.amazonaws.com'''
                }
            }
        }

        stage ("Docker Push")
        {
            steps{
                
                sh 'docker push 857330789064.dkr.ecr.ap-south-1.amazonaws.com/taskflow:${GIT_COMMIT}'

            }
        }

    }
}
