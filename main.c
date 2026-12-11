#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>

#define N 24
#define K 3
#define FEATURES 5

typedef struct {
    double values[FEATURES];
    int category;
} Student;

typedef struct {
    double distance;
    int category;
} Neighbor;

typedef struct Node {
    char name[100];
    int category;
    struct Node *next;
} Node;

Node *head = NULL;

const char *labels[] = {
    "Good", "Average", "Poor"
};

// Synthetic academic dataset

Student dataset[N] = {
    {{95,92,90,94,7},0},
    {{90,85,88,86,6},0},
    {{88,82,85,80,5},0},
    {{96,95,92,90,8},0},
    {{85,80,82,84,5},0},
    {{92,88,90,85,6},0},
    {{82,78,80,79,4},0},
    {{89,91,87,90,7},0},

    {{70,65,68,60,3},1},
    {{75,60,65,62,4},1},
    {{65,58,60,55,3},1},
    {{78,72,70,68,4},1},
    {{68,62,64,59,2},1},
    {{72,67,69,65,3},1},
    {{80,70,72,70,4},1},
    {{60,55,58,60,3},1},

    {{40,35,30,32,1},2},
    {{35,28,32,25,1},2},
    {{50,42,40,38,2},2},
    {{25,20,22,18,0.5},2},
    {{45,38,35,40,1},2},
    {{30,25,28,24,1},2},
    {{55,45,42,40,2},2},
    {{48,40,38,35,1.5},2}
};

// Data preprocessing and validation

int validate(double values[]) {
    for (int i = 0; i < FEATURES; i++) {
        double limit = (i == 4) ? 24 : 100;

        if (!isfinite(values[i]) ||
            values[i] < 0 ||
            values[i] > limit)
            return 0;
    }

    return 1;
}

// Normalization and Euclidean distance

double calculateDistance(double a[], double b[]) {
    double sum = 0;

    for (int i = 0; i < FEATURES; i++) {
        double scale = (i == 4) ? 24.0 : 100.0;
        double difference = (a[i] - b[i]) / scale;
        sum += difference * difference;
    }

    return sqrt(sum);
}

// Bubble sort for nearest neighbors

void sortNeighbors(Neighbor arr[], int size) {
    for (int i = 0; i < size - 1; i++) {
        for (int j = 0; j < size - i - 1; j++) {

            if (arr[j].distance > arr[j+1].distance) {

                Neighbor temp = arr[j];
                arr[j] = arr[j+1];
                arr[j+1] = temp;
            }
        }
    }
}

// K-Nearest Neighbors classification

int predict(double input[], int exclude) {

    Neighbor neighbors[N];
    int count = 0;

    for (int i = 0; i < N; i++) {

        if (i == exclude)
            continue;

        neighbors[count].distance =
            calculateDistance(input, dataset[i].values);

        neighbors[count].category =
            dataset[i].category;

        count++;
    }

    sortNeighbors(neighbors, count);

    int votes[3] = {0, 0, 0};

    for (int i = 0; i < K; i++) {
        votes[neighbors[i].category]++;
    }

    int result = neighbors[0].category;

    for (int i = 0; i < K; i++) {
        int category = neighbors[i].category;

        if (votes[category] > votes[result])
            result = category;
    }

    return result;
}

// Linked list for student records

void addRecord(char name[], int category) {

    Node *newNode = malloc(sizeof(Node));

    if (newNode == NULL)
        return;

    snprintf(newNode->name,
             sizeof(newNode->name), "%s", name);

    newNode->category = category;
    newNode->next = head;
    head = newNode;
}

// Linear searching

void searchStudent(char name[]) {

    Node *current = head;

    while (current != NULL) {

        if (strcmp(current->name, name) == 0) {

            printf("Student Found: %s\n",
                   current->name);

            printf("Performance: %s\n",
                   labels[current->category]);

            return;
        }

        current = current->next;
    }

    printf("Student not found.\n");
}

// Display student records

void displayRecords(void) {

    Node *current = head;

    if (current == NULL) {
        printf("No records available.\n");
        return;
    }

    while (current != NULL) {

        printf("%s - %s\n",
               current->name,
               labels[current->category]);

        current = current->next;
    }
}

// File handling

void saveRecord(char name[], int category) {

    FILE *file = fopen("records.txt", "a");

    if (file == NULL) {
        printf("File could not be opened.\n");
        return;
    }

    fprintf(file, "%s | %s\n",
            name, labels[category]);

    fclose(file);

    printf("Record saved successfully.\n");
}

// Model evaluation

void evaluateModel(void) {

    int correct = 0;

    for (int i = 0; i < N; i++) {

        int result = predict(dataset[i].values, i);

        if (result == dataset[i].category)
            correct++;
    }

    printf("\nModel Accuracy: %.2f%%\n",
           correct * 100.0 / N);

    printf("Correct Predictions: %d/%d\n",
           correct, N);

    printf("Leave-One-Out Cross Validation\n");
    printf("Synthetic demonstration dataset only.\n");
}

// Academic recommendations

void recommendation(int category, double values[]) {

    if (category == 0)
        printf("Maintain academic performance.\n");

    else if (category == 1)
        printf("Focus on academic improvement.\n");

    else
        printf("Additional academic support needed.\n");

    if (values[0] < 75)
        printf("Improve attendance.\n");

    if (values[1] < 60)
        printf("Revise examination topics.\n");

    if (values[2] < 60)
        printf("Improve assignment quality.\n");

    if (values[3] < 60)
        printf("Practice quiz questions.\n");

    if (values[4] < 3)
        printf("Increase regular study time.\n");
}

// Main program

int main(void) {

    int choice;
    char name[100];
    double input[FEATURES];

    printf("====================================\n");
    printf("AI-Based Student Performance System\n");
    printf("PBL Phase 3 - C Implementation\n");
    printf("====================================\n");

    while (1) {

        printf("\n1. Predict Performance\n");
        printf("2. Display Student Records\n");
        printf("3. Search Student\n");
        printf("4. Evaluate ML Model\n");
        printf("5. Exit\n");

        printf("Enter choice: ");

        if (scanf("%d", &choice) != 1)
            break;

        switch (choice) {

            case 1: {

                printf("Student Name: ");
                if (scanf(" %99[^\n]", name) != 1)
                    return 1;

                printf("Attendance: ");
                if (scanf("%lf", &input[0]) != 1)
                    return 1;

                printf("Previous Marks: ");
                if (scanf("%lf", &input[1]) != 1)
                    return 1;

                printf("Assignment Score: ");
                if (scanf("%lf", &input[2]) != 1)
                    return 1;

                printf("Quiz Marks: ");
                if (scanf("%lf", &input[3]) != 1)
                    return 1;

                printf("Study Hours: ");
                if (scanf("%lf", &input[4]) != 1)
                    return 1;

                if (!validate(input)) {
                    printf("Invalid academic data.\n");
                    break;
                }

                int result = predict(input, -1);

                printf("\nPrediction: %s Performance\n",
                       labels[result]);

                recommendation(result, input);

                addRecord(name, result);
                saveRecord(name, result);

                break;
            }

            case 2:
                displayRecords();
                break;

            case 3:
                printf("Enter student name: ");
                if (scanf(" %99[^\n]", name) != 1)
                    return 1;
                searchStudent(name);
                break;

            case 4:
                evaluateModel();
                break;

            case 5:

                while (head != NULL) {
                    Node *temp = head;
                    head = head->next;
                    free(temp);
                }

                printf("Thank you!\n");
                return 0;

            default:
                printf("Invalid choice.\n");
        }
    }

    return 0;
}
